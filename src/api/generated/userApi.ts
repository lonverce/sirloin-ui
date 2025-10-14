/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

interface BaseSirloinSessionVerifyResult {
  /** @format date-time */
  expiresAt?: string;
  success: string;
}

type BaseSirloinSessionVerifyResultSuccessMapping<Key, Type> = {
  success: Key;
} & Type;

interface BaseSirloinUpsertMapItemDto {
  $type: string;
  /** @format uuid */
  baseItemId?: string;
  isAutoAddByPost?: boolean;
  /** @format float */
  postOt?: number | null;
  /** @format float */
  preOt?: number | null;
  supportAutoAdd?: boolean;
}

type BaseSirloinUpsertMapItemDtoTypeMapping<Key, Type> = {
  $type: Key;
} & Type;

interface BaseSirloinUpsertOffItemDto {
  $type: string;
  name: string | null;
}

type BaseSirloinUpsertOffItemDtoTypeMapping<Key, Type> = {
  $type: Key;
} & Type;

export interface SirloinAccountDto {
  disabled?: boolean;
  emailAddress: string | null;
  /** @format uuid */
  id?: string;
  name: string | null;
}

export interface SirloinArrangementDto {
  baseItems: SirloinBaseItemDto[] | null;
  brand: string | null;
  /** @format date-time */
  creationTime: string;
  /** @format uuid */
  id?: string;
  /** @format date-time */
  lastModificationTime?: string | null;
  mapItems: SirloinMapItemDto[] | null;
  offItems: SirloinOffItemDto[] | null;
  /** @format uuid */
  sirloinUserId: string;
  staffs: SirloinStaffDto[] | null;
  storeId: string | null;
  storeName: string | null;
}

export interface SirloinArrangementListDto {
  brand: string | null;
  /** @format date-time */
  creationTime: string;
  disabled?: boolean;
  /** @format uuid */
  id?: string;
  /** @format date-time */
  lastModificationTime?: string | null;
  /** @format uuid */
  sirloinUserId: string;
  staffs: SirloinStaffDto[] | null;
  storeId: string | null;
  storeName: string | null;
}

export interface SirloinBaseItemDto {
  externalId: string | null;
  from: string | null;
  /** @format uuid */
  id?: string;
  isShared?: boolean;
  name: string | null;
  to: string | null;
}

export type SirloinCreateMapItemDto = BaseSirloinUpsertMapItemDto & {
  /** @maxLength 10 */
  name: string | null;
};

export type SirloinCreateOffItemDto = BaseSirloinUpsertOffItemDto & object;

export interface SirloinCreateSessionByUserRequest {
  /**
   * @format email
   * @maxLength 256
   */
  emailAddress: string | null;
}

export type SirloinDeleteMapItemDto = BaseSirloinUpsertMapItemDto & {
  /** @format uuid */
  id: string;
};

export type SirloinDeleteOffItemDto = BaseSirloinUpsertOffItemDto & {
  /** @format uuid */
  id: string;
};

export interface SirloinMapItemDto {
  /** @format uuid */
  baseItemId?: string;
  /** @format uuid */
  id?: string;
  isAutoAddByPost?: boolean;
  name: string | null;
  /** @format float */
  postOt?: number | null;
  /** @format float */
  preOt?: number | null;
  supportAutoAdd?: boolean;
}

export interface SirloinOffItemDto {
  /** @format uuid */
  id?: string;
  name: string | null;
}

export interface SirloinSessionDto {
  createType?: SirloinSessionsSirloinSessionCreateType;
  /** @format date-time */
  creationTime?: string;
  /** @format date-time */
  expirationTime?: string;
  /** @format uuid */
  id?: string;
  role: string | null;
  /** @format uuid */
  sirloinAccountId?: string;
  status?: SirloinSessionsSirloinSessionStatus;
}

export type SirloinSessionVerifyFailedResult =
  BaseSirloinSessionVerifyResult & {
    /** @format int32 */
    allowRetryCount?: number;
  };

export interface SirloinSessionVerifyRequest {
  verifyCode: string | null;
}

export type SirloinSessionVerifyResult = BaseSirloinSessionVerifyResult &
  (
    | BaseSirloinSessionVerifyResultSuccessMapping<
        "false",
        SirloinSessionVerifyFailedResult
      >
    | BaseSirloinSessionVerifyResultSuccessMapping<
        "true",
        SirloinSessionVerifySuccessResult
      >
  );

export type SirloinSessionVerifySuccessResult =
  BaseSirloinSessionVerifyResult & {
    account: SirloinAccountDto;
    session: SirloinSessionDto;
    token: string | null;
    user: SirloinUserDto;
  };

/** @format int32 */
export type SirloinSessionsSirloinSessionCreateType = 0 | 1 | 2;

/** @format int32 */
export type SirloinSessionsSirloinSessionStatus = 0 | 1 | 2 | 3;

export interface SirloinStaffDto {
  id: string | null;
  name: string | null;
}

export interface SirloinStaffWorkScheduleDto {
  items: SirloinWorkScheduleItemDto[] | null;
  staffId: string | null;
  staffName: string | null;
}

export interface SirloinUpdateArrangementRequest {
  mapItems:
    | (
        | SirloinUpsertMapItemDto
        | SirloinUpdateMapItemDto
        | SirloinCreateMapItemDto
        | SirloinDeleteMapItemDto
      )[]
    | null;
  offItems:
    | (
        | SirloinUpsertOffItemDto
        | SirloinCreateOffItemDto
        | SirloinDeleteOffItemDto
      )[]
    | null;
}

export type SirloinUpdateMapItemDto = BaseSirloinUpsertMapItemDto & {
  /** @format uuid */
  id: string;
};

export interface SirloinUploadWorkScheduleRequest {
  brand: string | null;
  /**
   * @format int32
   * @min 1
   * @max 12
   */
  month?: number;
  personalSchedules: SirloinStaffWorkScheduleDto[] | null;
  storeId: string | null;
  /**
   * @format int32
   * @min 2025
   * @max 2084
   */
  year?: number;
}

export interface SirloinUploadWorkScheduleResponse {
  /** @format int32 */
  saveCount?: number;
  storeName: string | null;
  useStaffAccount: string | null;
}

export type SirloinUpsertMapItemDto = BaseSirloinUpsertMapItemDto &
  (
    | BaseSirloinUpsertMapItemDtoTypeMapping<"update", SirloinUpdateMapItemDto>
    | BaseSirloinUpsertMapItemDtoTypeMapping<"create", SirloinCreateMapItemDto>
    | BaseSirloinUpsertMapItemDtoTypeMapping<"delete", SirloinDeleteMapItemDto>
  );

export type SirloinUpsertOffItemDto = BaseSirloinUpsertOffItemDto &
  (
    | BaseSirloinUpsertOffItemDtoTypeMapping<"create", SirloinCreateOffItemDto>
    | BaseSirloinUpsertOffItemDtoTypeMapping<"delete", SirloinDeleteOffItemDto>
  );

export interface SirloinUserDto {
  displayName: string | null;
  /** @format uuid */
  id?: string;
  /** @format uuid */
  sirloinAccountId?: string;
  staffAccount: string | null;
}

export interface SirloinVerifyingSessionDto {
  /** @format date-time */
  creationTime?: string;
  /** @format date-time */
  expirationTime?: string;
  /** @format uuid */
  id?: string;
  status?: SirloinSessionsSirloinSessionStatus;
}

export interface SirloinWorkScheduleItemDto {
  baseItemId: string | null;
  /**
   * @format float
   * @min 0.5
   * @max 7.5
   */
  postOt?: number | null;
  /**
   * @format float
   * @min 0.5
   * @max 7.5
   */
  preOt?: number | null;
}

import type {
  AxiosInstance,
  AxiosRequestConfig,
  HeadersDefaults,
  ResponseType,
} from "axios";
import axios from "axios";

export type QueryParamsType = Record<string | number, any>;

export interface FullRequestParams
  extends Omit<AxiosRequestConfig, "data" | "params" | "url" | "responseType"> {
  /** set parameter to `true` for call `securityWorker` for this request */
  secure?: boolean;
  /** request path */
  path: string;
  /** content type of request body */
  type?: ContentType;
  /** query params */
  query?: QueryParamsType;
  /** format of response (i.e. response.json() -> format: "json") */
  format?: ResponseType;
  /** request body */
  body?: unknown;
}

export type RequestParams = Omit<
  FullRequestParams,
  "body" | "method" | "query" | "path"
>;

export interface ApiConfig<SecurityDataType = unknown>
  extends Omit<AxiosRequestConfig, "data" | "cancelToken"> {
  securityWorker?: (
    securityData: SecurityDataType | null,
  ) => Promise<AxiosRequestConfig | void> | AxiosRequestConfig | void;
  secure?: boolean;
  format?: ResponseType;
}

export enum ContentType {
  Json = "application/json",
  JsonApi = "application/vnd.api+json",
  FormData = "multipart/form-data",
  UrlEncoded = "application/x-www-form-urlencoded",
  Text = "text/plain",
}

export class HttpClient<SecurityDataType = unknown> {
  public instance: AxiosInstance;
  private securityData: SecurityDataType | null = null;
  private securityWorker?: ApiConfig<SecurityDataType>["securityWorker"];
  private secure?: boolean;
  private format?: ResponseType;

  constructor({
    securityWorker,
    secure,
    format,
    ...axiosConfig
  }: ApiConfig<SecurityDataType> = {}) {
    this.instance = axios.create({
      ...axiosConfig,
      baseURL: axiosConfig.baseURL || "",
    });
    this.secure = secure;
    this.format = format;
    this.securityWorker = securityWorker;
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data;
  };

  protected mergeRequestParams(
    params1: AxiosRequestConfig,
    params2?: AxiosRequestConfig,
  ): AxiosRequestConfig {
    const method = params1.method || (params2 && params2.method);

    return {
      ...this.instance.defaults,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...((method &&
          this.instance.defaults.headers[
            method.toLowerCase() as keyof HeadersDefaults
          ]) ||
          {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    };
  }

  protected stringifyFormItem(formItem: unknown) {
    if (typeof formItem === "object" && formItem !== null) {
      return JSON.stringify(formItem);
    } else {
      return `${formItem}`;
    }
  }

  protected createFormData(input: Record<string, unknown>): FormData {
    if (input instanceof FormData) {
      return input;
    }
    return Object.keys(input || {}).reduce((formData, key) => {
      const property = input[key];
      const propertyContent: any[] =
        property instanceof Array ? property : [property];

      for (const formItem of propertyContent) {
        const isFileType = formItem instanceof Blob || formItem instanceof File;
        formData.append(
          key,
          isFileType ? formItem : this.stringifyFormItem(formItem),
        );
      }

      return formData;
    }, new FormData());
  }

  public request = async <T = any, _E = any>({
    secure,
    path,
    type,
    query,
    format,
    body,
    ...params
  }: FullRequestParams): Promise<T> => {
    const secureParams =
      ((typeof secure === "boolean" ? secure : this.secure) &&
        this.securityWorker &&
        (await this.securityWorker(this.securityData))) ||
      {};
    const requestParams = this.mergeRequestParams(params, secureParams);
    const responseFormat = format || this.format || undefined;

    if (
      type === ContentType.FormData &&
      body &&
      body !== null &&
      typeof body === "object"
    ) {
      body = this.createFormData(body as Record<string, unknown>);
    }

    if (
      type === ContentType.Text &&
      body &&
      body !== null &&
      typeof body !== "string"
    ) {
      body = JSON.stringify(body);
    }

    return this.instance
      .request({
        ...requestParams,
        headers: {
          ...(requestParams.headers || {}),
          ...(type ? { "Content-Type": type } : {}),
        },
        params: query,
        responseType: responseFormat,
        data: body,
        url: path,
      })
      .then((response) => response.data);
  };
}

/**
 * @title User API
 * @version v1
 */
export class UserApi<
  SecurityDataType extends unknown,
> extends HttpClient<SecurityDataType> {
  userApi = {
    /**
     * No description
     *
     * @tags Arrangement
     * @name AddArrangementsReload
     * @request POST:/user-api/arrangements/reload
     * @secure
     */
    addArrangementsReload: (params: RequestParams = {}) =>
      this.request<void, any>({
        path: `/user-api/arrangements/reload`,
        method: "POST",
        secure: true,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Session
     * @name AddSessionsVerification
     * @request POST:/user-api/sessions/{id}/verification
     * @secure
     */
    addSessionsVerification: (
      id: string,
      data: SirloinSessionVerifyRequest,
      params: RequestParams = {},
    ) =>
      this.request<
        SirloinSessionVerifyFailedResult | SirloinSessionVerifySuccessResult,
        any
      >({
        path: `/user-api/sessions/${id}/verification`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags WorkSchedule
     * @name CreateSchedules
     * @request POST:/user-api/schedules
     * @secure
     */
    createSchedules: (
      data: SirloinUploadWorkScheduleRequest,
      params: RequestParams = {},
    ) =>
      this.request<SirloinUploadWorkScheduleResponse, any>({
        path: `/user-api/schedules`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Session
     * @name CreateSessions
     * @request POST:/user-api/sessions
     * @secure
     */
    createSessions: (
      data: SirloinCreateSessionByUserRequest,
      params: RequestParams = {},
    ) =>
      this.request<SirloinVerifyingSessionDto, any>({
        path: `/user-api/sessions`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Arrangement
     * @name DeleteArrangementsById
     * @request DELETE:/user-api/arrangements/{id}
     * @secure
     */
    deleteArrangementsById: (id: string, params: RequestParams = {}) =>
      this.request<void, any>({
        path: `/user-api/arrangements/${id}`,
        method: "DELETE",
        secure: true,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Arrangement
     * @name GetArrangements
     * @request GET:/user-api/arrangements
     * @secure
     */
    getArrangements: (params: RequestParams = {}) =>
      this.request<SirloinArrangementListDto[], any>({
        path: `/user-api/arrangements`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Arrangement
     * @name GetArrangementsById
     * @request GET:/user-api/arrangements/{id}
     * @secure
     */
    getArrangementsById: (id: string, params: RequestParams = {}) =>
      this.request<SirloinArrangementDto, any>({
        path: `/user-api/arrangements/${id}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags My
     * @name GetMyAccount
     * @request GET:/user-api/my/account
     * @secure
     */
    getMyAccount: (params: RequestParams = {}) =>
      this.request<SirloinAccountDto, any>({
        path: `/user-api/my/account`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags My
     * @name GetMySession
     * @request GET:/user-api/my/session
     * @secure
     */
    getMySession: (params: RequestParams = {}) =>
      this.request<SirloinSessionDto, any>({
        path: `/user-api/my/session`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags My
     * @name GetMyUser
     * @request GET:/user-api/my/user
     * @secure
     */
    getMyUser: (params: RequestParams = {}) =>
      this.request<SirloinUserDto, any>({
        path: `/user-api/my/user`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Arrangement
     * @name UpdateArrangementsById
     * @request PUT:/user-api/arrangements/{id}
     * @secure
     */
    updateArrangementsById: (
      id: string,
      data: SirloinUpdateArrangementRequest,
      params: RequestParams = {},
    ) =>
      this.request<SirloinArrangementDto, any>({
        path: `/user-api/arrangements/${id}`,
        method: "PUT",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),
  };
}
