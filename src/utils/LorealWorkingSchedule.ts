import type { Row } from 'read-excel-file'

import type {
  SirloinArrangementDto,
  SirloinWorkScheduleItemDto,
  SirloinUploadWorkScheduleRequest,
  SirloinStaffWorkScheduleDto,
} from '@/api/generated/userApi'

export interface YslCalendarItem {
  baseItemId: string
  preOt?: number
  postOt?: number
}

export interface SchedulePreviewDay {
  name: string
  preOt?: number
  postOt?: number
}

interface MappedScheduleItem {
  name?: string
  workItem: SirloinWorkScheduleItemDto
}

/**
 * 读取并解析欧莱雅工作排班表
 * @param year 年份
 * @param month 月份 (1-12)
 */
export const readWorkingSchedule = function (
  arrangement: SirloinArrangementDto,
  year: number,
  month: number,
  rows: Row[],
  checkWeekday = true,
) {
  const currentDay = new Date(year, month - 1, 1)
  const expectedTotalDays = getDaysInMonth(year, month)

  if (rows.length < 3) {
    throw new Error('排班表行数不足3行')
  }
  // rows[0] 标题行
  // rows[1] 日期行
  // rows[2] 星期行
  // rows[3...] 人员排班行

  const dayRow = rows[1]!
  const weekDayRow = rows[2]!

  if (dayRow.length < expectedTotalDays + 1) {
    throw new Error(`排班表的日期列少于${expectedTotalDays}列`)
  }

  if (weekDayRow.length < expectedTotalDays + 1) {
    throw new Error(`排班表的星期列少于${expectedTotalDays}列`)
  }

  for (let i = 0; i < expectedTotalDays; i++, currentDay.setDate(currentDay.getDate() + 1)) {
    const expectedDay = i + 1
    const dayTxt = (dayRow[expectedDay] ?? '').toString().trim()

    const actualDay = Number.parseInt(dayTxt)
    if (Number.isNaN(actualDay)) {
      throw new Error(`请检查单元格[${toExcelColumnName(1, expectedDay)}], 应为'${expectedDay}'`)
    }

    if (actualDay !== expectedDay) {
      throw new Error(`请检查单元格[${toExcelColumnName(1, expectedDay)}], 应为'${expectedDay}'`)
    }

    if (checkWeekday) {
      const w = (weekDayRow[expectedDay] ?? '').toString().trim()
      const expW = '日一二三四五六'[currentDay.getDay()]
      if (w !== expW) {
        throw new Error(`请检查单元格[${toExcelColumnName(2, expectedDay)}], 应为'${expW}'`)
      }
    }
  }

  const startRow = 3
  let endRow = startRow

  // key: 员工Id
  const data: SirloinStaffWorkScheduleDto[] = []
  const previewDays: SchedulePreviewDay[][] = []

  const calendarItemMap = toCalendarItemMap(arrangement)
  const offItemSet = toOffItemSet(arrangement)

  const breakKeywords = ['业绩','指标','客人','休息','年假','会议']

  while (true) {
    const staffRow = rows[endRow]!
    const staffName = (staffRow[0] ?? '').toString().trim()
    if (!staffName || breakKeywords.findIndex(kw => staffName.includes(kw)) != -1) {
      break
    }

    const staff = arrangement.staffs?.find((staff) => staff.name === staffName)

    if (!staff) {
      throw new Error(`无法识别的员工: ${staffName} (请确认该员工存在或重新同步门店数据)`)
    }

    const list: SirloinWorkScheduleItemDto[] = []
    const days: SchedulePreviewDay[] = []

    for (let i = 1; i <= expectedTotalDays; i++) {
      const config = (staffRow[i] ?? '').toString().trim()
      if (!config) {
        throw new Error(
          `请检查单元格[${toExcelColumnName(endRow, i)}], ${staffName} 的 ${i} 号排班信息缺失`,
        )
      }

      if (offItemSet.has(config)) {
        list.push(null!)
        days.push({ name: config })
        continue
      }

      const mappedItem = calendarItemMap.get(config)
      if (!mappedItem) {
        throw new Error(
          `无法识别的排班项: '${config}' (请确认该排班项已在“自定义班次”或“自定义休假”中创建)`,
        )
      }

      const { name, workItem } = mappedItem
      list.push(workItem)
      days.push({
        name: name || `未命名班次（${config}）`,
        preOt: workItem.preOt ?? undefined,
        postOt: workItem.postOt ?? undefined,
      })
    }

    data.push({
      staffId: staff.id!,
      staffName: staff.name!,
      items: [...list],
    })
    previewDays.push(days)
    endRow++
  }

  const schedule = {
    year,
    month,
    storeId: arrangement.storeId!,
    brand: arrangement.brand!,
    personalSchedules: data,
  } satisfies SirloinUploadWorkScheduleRequest

  return { schedule, previewDays }
}

/**
 * 获取指定年份和月份的天数
 * @param year 年份
 * @param month 月份 (1-12)
 * @returns 该月的天数
 */
function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

function toExcelColumnName(rowIndex: number, colIndex: number): string {
  const digit = 26

  colIndex = Math.floor(colIndex)
  let name = ''

  do {
    const mod = colIndex % digit
    name = String.fromCharCode(65 + mod) + name
    colIndex = Math.floor(colIndex / digit)
  } while (colIndex !== 0)

  return `${name}${rowIndex + 1}`
}

function toCalendarItemMap(
  arrangement: SirloinArrangementDto,
): Map<string, MappedScheduleItem> {
  const map = new Map<string, MappedScheduleItem>()
  const baseItemMap = new Map(
    arrangement.baseItems?.filter((item) => item.externalId).map((item) => [item.id, item]),
  )

  arrangement.mapItems!.forEach((item) => {
    const baseItem = baseItemMap.get(item.baseItemId)

    if (!baseItem?.externalId) {
      throw new Error(`无法识别的基础班次: ${item.name} (请在重新同步门店数据再试)`)
    }

    const name = baseItem.name?.trim()
    const baseItemId = baseItem.externalId

    map.set(item.name!, {
      name,
      workItem: {
        baseItemId,
        preOt: item.supportAutoAdd ? undefined : (item.preOt ?? undefined),
        postOt: item.supportAutoAdd ? undefined : (item.postOt ?? undefined),
      },
    })

    if (!item.supportAutoAdd) return

    for (let hours = 0.5; hours <= 7.5; hours += 0.5) {
      const label = `${item.name}+${hours}`
      if (map.has(label)) continue

      map.set(label, {
        name,
        workItem: {
          baseItemId,
          preOt: item.isAutoAddByPost ? undefined : hours,
          postOt: item.isAutoAddByPost ? hours : undefined,
        },
      })
    }
  })

  return map
}

function toOffItemSet(arrangement: SirloinArrangementDto): Set<string> {
  const set = new Set<string>()
  arrangement.offItems?.forEach((item) => {
    if (item && item.name) {
      set.add(item.name)
    }
  })
  return set
}
