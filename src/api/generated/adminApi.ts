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

/** 验证码验证结果，由 success 的字符串值 true 或 false 区分分支。HTTP 200 可能表示验证码错误。 */
interface BaseSirloinSessionVerifyResult {
  /**
   * 成功时为已验证会话及当前 JWT 的到期时间。失败时为验证码会话的到期时间。
   * @format date-time
   */
  expiresAt?: string;
  /** 字符串判别值。"true" 表示验证成功并签发令牌，"false" 表示验证码不匹配。 */
  success: string;
}

type BaseSirloinSessionVerifyResultSuccessMapping<Key, Type> = {
  success: Key;
} & Type;

/** Sirloin 登录账户信息。继承的 id 是站内账户 GUID，用于管理端账户查询、启用和禁用。 */
export interface SirloinAccountDto {
  /** true 表示普通账户已禁用，无法申请验证码或通过会话验证取得新令牌。false 表示账户已启用。 */
  disabled?: boolean;
  /** 登录验证码投递邮箱。普通账户的邮箱在开户时转为小写并去除首尾空白。 */
  emailAddress: string | null;
  /**
   * 站内登录账户 GUID，用于管理端查询、启用或禁用账户。
   * @format uuid
   */
  id?: string;
  /** 站内账户名称，由管理员开户时设置。 */
  name: string | null;
}

/** 管理端用户详情，包含登录账户和最近成功登录时间。 */
export type SirloinAdminUserDetailDto = SirloinAdminUserSummaryDto & {
  /**
   * 最近一次普通用户会话通过验证码验证的时间。已过期的成功会话仍计入历史，从未成功登录时为 null。
   * @format date-time
   */
  lastLoginTime?: string | null;
};

/** 管理端用户列表项，包含基础用户资料及关联登录账户。 */
export type SirloinAdminUserListItemDto = SirloinAdminUserSummaryDto & object;

/** 管理端用户的分页结果。 */
export interface SirloinAdminUserListResultDto {
  /** 本页用户，按创建时间降序排列，同一创建时间按用户 ID 降序排列。没有本页数据时为空数组。 */
  items: SirloinAdminUserListItemDto[] | null;
  /**
   * 应用分页前的普通用户总数，包含已禁用和缺少关联账户的用户。
   * @format int64
   */
  totalCount?: number;
}

/** 管理端列表及详情共用的用户和账户资料。用户字段沿用普通用户资料契约。 */
export interface SirloinAdminUserSummaryDto {
  /** 登录账户及其启停状态。历史用户缺少关联账户时为 null，此时无法操作登录状态。 */
  account?: SirloinAccountDto | null;
  /** 用户在 Sirloin 内的展示昵称。 */
  displayName: string | null;
  /**
   * 站内用户 GUID，用于查询管理端用户详情。账户操作使用 sirloinAccountId。
   * @format uuid
   */
  id?: string;
  /**
   * 关联站内登录账户的 GUID，用作账户查询、停用和启用接口的路径参数 id。
   * @format uuid
   */
  sirloinAccountId?: string;
  /** 用户绑定的中智员工账号，用于同步门店和上传排班。 */
  staffAccount: string | null;
}

/** 通过服务器预先配置的管理员邮箱申请登录验证码。 */
export interface SirloinCreateSessionByAdminRequest {
  /**
   * 管理员邮箱，须为合法邮箱格式且不超过 256 个字符。服务端忽略大小写比较，并将邮件发往配置中的地址。
   * @format email
   * @maxLength 256
   */
  emailAddress: string | null;
}

/** 管理员开户请求。后端同时创建并启用一个登录账户和一条关联的用户资料。 */
export interface SirloinCreateUserRequest {
  /**
   * 站内登录账户名称，最长 50 个字符。去除首尾空白后必须唯一。
   * @maxLength 50
   */
  accountName: string | null;
  /**
   * 登录验证码投递邮箱，最长 256 个字符。后台转为小写、去除首尾空白后检查唯一性。请传入可正常收信的地址。
   * @maxLength 256
   */
  emailAddress: string | null;
  /**
   * 绑定的中智员工账号，必须恰好为 9 位大写英文字母或数字，且只能绑定一个站内用户。
   * @pattern ^[A-Z0-9]{9}$
   */
  staffAccount: string | null;
  /**
   * 站内展示昵称，最长 10 个字符。去除首尾空白后必须唯一。
   * @maxLength 10
   */
  userDisplayName: string | null;
}

/** 登录会话详情。继承的 id 是站内会话 GUID，与申请验证码时返回的会话 ID 对应。 */
export interface SirloinSessionDto {
  /** 会话创建方式：0 未知，1 邮箱验证码，2 密码方式枚举值。当前邮箱入口创建值为 1 的会话。 */
  createType?: SirloinSessionsSirloinSessionCreateType;
  /**
   * 服务端创建验证码会话时的时间，使用 JSON 日期时间格式。
   * @format date-time
   */
  creationTime?: string;
  /**
   * 会话到期时间。待验证时是验证码截止时间，验证成功后是会话和签发的 JWT 的到期时间。
   * @format date-time
   */
  expirationTime?: string;
  /**
   * 站内会话 GUID。待验证时用于验证码验证路由。
   * @format uuid
   */
  id?: string;
  /** 会话角色字符串，Admin 表示管理员，User 表示普通用户。调用受保护接口时必须使用角色匹配的令牌。 */
  role: string | null;
  /**
   * 此会话关联的站内登录账户 GUID。
   * @format uuid
   */
  sirloinAccountId?: string;
  /** 会话状态：0 无效，1 待验证，2 已拒绝，3 已验证。 */
  status?: SirloinSessionsSirloinSessionStatus;
}

/** 验证码不匹配时的验证结果，success 等于字符串 false。 */
export type SirloinSessionVerifyFailedResult =
  BaseSirloinSessionVerifyResult & {
    /**
     * 本次错误已计入后的剩余尝试次数。为 0 时应停止继续验证本会话。
     * @format int32
     */
    allowRetryCount?: number;
  };

/** 邮箱验证码验证请求。会话 ID 放在路径中，请求体提供该会话收到的验证码。 */
export interface SirloinSessionVerifyRequest {
  /** 邮箱收到的六位数字验证码，以字符串传输。它与申请验证码时取得的会话 ID 配套使用。 */
  verifyCode: string | null;
}

/** 验证码验证结果，由 success 的字符串值 true 或 false 区分分支。HTTP 200 可能表示验证码错误。 */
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

/** 验证码验证成功时的结果，success 等于字符串 true。 */
export type SirloinSessionVerifySuccessResult =
  BaseSirloinSessionVerifyResult & {
    /** 登录账户信息。管理员登录返回用于展示的管理员账户信息，发码地址由服务端配置决定。 */
    account: SirloinAccountDto;
    /** 验证后的会话详情，含实际角色和到期时间。 */
    session: SirloinSessionDto;
    /** 服务端签发的 JWT 原文。后续请求使用 Authorization 头，值为 Bearer 后跟空格和此令牌。 */
    token: string | null;
    /** 普通用户资料，管理员登录则返回用于展示的管理员资料。 */
    user: SirloinUserDto;
  };

/**
 * 会话创建方式：0 未知，1 邮箱验证码，2 密码方式枚举值。当前邮箱入口创建值为 1 的会话。
 * @format int32
 */
export type SirloinSessionsSirloinSessionCreateType = 0 | 1 | 2;

/**
 * 会话状态：0 无效，1 待验证，2 已拒绝，3 已验证。
 * @format int32
 */
export type SirloinSessionsSirloinSessionStatus = 0 | 1 | 2 | 3;

/** 用户资料。普通用户的 id 是站内用户 GUID。管理员验证码登录返回用于展示的管理员资料。 */
export interface SirloinUserDto {
  /** 用户在 Sirloin 内的展示昵称。 */
  displayName: string | null;
  /**
   * 站内用户 GUID，用于查询用户资料。管理员登录结果中的用户信息用于展示。
   * @format uuid
   */
  id?: string;
  /**
   * 关联站内登录账户的 GUID。普通用户可用此值作为管理端账户接口的 id。
   * @format uuid
   */
  sirloinAccountId?: string;
  /** 用户绑定的中智员工账号，用于同步门店和上传排班。管理员会话中的该值为空字符串。 */
  staffAccount: string | null;
}

/** 待验证的登录会话。将继承的 id 原样传给验证码验证路由。此时还没有令牌。 */
export interface SirloinVerifyingSessionDto {
  /**
   * 服务器创建此验证码会话的时间，使用 JSON 日期时间格式。
   * @format date-time
   */
  creationTime?: string;
  /**
   * 验证码截止时间。默认自申请起 10 分钟，以服务端返回值为准，过期后重新申请会话。
   * @format date-time
   */
  expirationTime?: string;
  /**
   * 站内会话 GUID。待验证时用于验证码验证路由。
   * @format uuid
   */
  id?: string;
  /** 会话状态：0 无效，1 待验证，2 已拒绝，3 已验证。 */
  status?: SirloinSessionsSirloinSessionStatus;
}

/** 公共错误信息。前端可按稳定的业务错误码区分处理分支。 */
export interface VoloAbpHttpRemoteServiceErrorInfo {
  /** 业务错误码，例如 SE:VerifyExpired。无对应错误码时可能为 null。 */
  code?: string | null;
  /** 随业务错误码附带的键值数据，字段取决于具体错误，可能为 null。 */
  data?: Record<string, any> | null;
  /** 服务端允许公开的补充说明，缺省时可能为 null。 */
  details?: string | null;
  /** 用于向调用者说明失败原因的消息。消息可能是本地化文本。 */
  message?: string | null;
  /** 字段校验失败时的错误列表，其他错误可能没有此数据。 */
  validationErrors?: VoloAbpHttpRemoteServiceValidationErrorInfo[] | null;
}

/** 业务异常或字段验证失败时可能返回的公共错误响应。 */
export interface VoloAbpHttpRemoteServiceErrorResponse {
  /** 公共错误信息。前端可按稳定的业务错误码区分处理分支。 */
  error?: VoloAbpHttpRemoteServiceErrorInfo | null;
}

/** 一条字段或跨字段校验错误。 */
export interface VoloAbpHttpRemoteServiceValidationErrorInfo {
  /** 涉及的请求字段名。跨字段或对象级校验可能没有对应字段名。 */
  members?: string[] | null;
  /** 本条校验错误的说明。 */
  message?: string | null;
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

export type ContentType =
  | "application/json"
  | "application/vnd.api+json"
  | "multipart/form-data"
  | "application/x-www-form-urlencoded"
  | "text/plain";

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
      type === "multipart/form-data" &&
      body &&
      body !== null &&
      typeof body === "object"
    ) {
      body = this.createFormData(body as Record<string, unknown>);
    }

    if (
      type === "text/plain" &&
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
 * @title Admin API
 * @version v1
 *
 * ## 管理端对接
 *
 * 1. 匿名调用 `POST /admin-api/sessions`，仅提交配置的管理员邮箱 `emailAddress`。保存响应的会话 `id`，等待邮箱收码。
 * 2. 匿名调用 `POST /admin-api/sessions/{id}/verification`，提交字符串 `verifyCode`。先判断响应的字符串 `success`，值为 `"true"` 才从 `token` 取得 Admin JWT。值为 `"false"` 时读取剩余次数和验证码到期时间。
 * 3. 请求管理接口时发送 `Authorization: Bearer <JWT>`，可通过 `GET /admin-api/my/session` 查看当前令牌关联的会话。
 * 4. 用 `POST /admin-api/users` 给普通用户开户。返回的 `id` 是用户 ID，`sirloinAccountId` 是登录账户 ID。
 * 5. 用 `GET /admin-api/users` 分页查看用户及账户状态。用用户 `id` 请求 `GET /admin-api/users/{id}`，查看最近成功登录时间 `lastLoginTime`。
 * 6. 账户存在时，取用户资料中的 `sirloinAccountId` 作为路径参数 `{id}`，请求 `POST /admin-api/accounts/{id}/disable` 停用账户，或请求 `POST /admin-api/accounts/{id}/enable` 启用账户。根据响应的 `disabled` 更新页面状态。`account` 为 `null` 时，禁用账户启停操作。停用会阻止后续登录，已签发的 JWT 按原有效期验证。
 *
 * 业务异常有时返回 `error.code` 和 `error.message`，字段验证错误还可能包含 `error.validationErrors`。JWT 的 401 或角色不足的 403 可能没有响应体。
 */
export class AdminApi<
  SecurityDataType extends unknown,
> extends HttpClient<SecurityDataType> {
  adminApi = {
    /**
     * @description 前端使用 Admin 角色的 Bearer JWT。操作保存并返回账户的禁用状态。禁用后普通账户不能再申请邮箱验证码或通过验证码取得新令牌；此接口不会主动撤销已经签发的 JWT。重复禁用仍返回当前状态。
     *
     * @tags Account
     * @name AddAccountsDisable
     * @summary 禁用指定登录账户。
     * @request POST:/admin-api/accounts/{id}/disable
     * @secure
     */
    addAccountsDisable: (id: string, params: RequestParams = {}) =>
      this.request<
        SirloinAccountDto,
        void | VoloAbpHttpRemoteServiceErrorResponse
      >({
        path: `/admin-api/accounts/${id}/disable`,
        method: "POST",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 前端使用 Admin 角色的 Bearer JWT。操作保存并返回账户状态；已启用的普通账户可重新按邮箱验证码流程登录。重复启用仍返回当前状态。
     *
     * @tags Account
     * @name AddAccountsEnable
     * @summary 重新启用指定登录账户。
     * @request POST:/admin-api/accounts/{id}/enable
     * @secure
     */
    addAccountsEnable: (id: string, params: RequestParams = {}) =>
      this.request<
        SirloinAccountDto,
        void | VoloAbpHttpRemoteServiceErrorResponse
      >({
        path: `/admin-api/accounts/${id}/enable`,
        method: "POST",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 匿名调用。使用同组验证码申请接口返回的会话 ID，令牌角色由会话决定。先判断响应中的字符串 success。值 true 时保存 token，后续发送 Authorization: Bearer <token>。值 false 时读取 allowRetryCount 与 expiresAt，次数已用完就停止重试。过期、次数超限或不可验证的会话可能返回业务错误，此时重新申请验证码。
     *
     * @tags Session
     * @name AddSessionsVerification
     * @summary 使用邮箱验证码验证登录会话并取得 JWT。
     * @request POST:/admin-api/sessions/{id}/verification
     */
    addSessionsVerification: (
      id: string,
      data: SirloinSessionVerifyRequest,
      params: RequestParams = {},
    ) =>
      this.request<
        SirloinSessionVerifyFailedResult | SirloinSessionVerifySuccessResult,
        VoloAbpHttpRemoteServiceErrorResponse
      >({
        path: `/admin-api/sessions/${id}/verification`,
        method: "POST",
        body: data,
        type: "application/json",
        format: "json",
        ...params,
      }),

    /**
     * @description 匿名调用。邮箱必须与服务器配置的管理员邮箱匹配，比较忽略大小写，验证码发往该配置地址。申请成功只创建待验证会话。保存返回的 id，在 POST /admin-api/sessions/{id}/verification 提交邮箱验证码。邮箱不匹配返回 SE:InvalidAdminAccountOrPassword。邮件发送失败时不要使用本次会话继续验证。
     *
     * @tags Session
     * @name CreateSessions
     * @summary 向管理员邮箱申请登录验证码。
     * @request POST:/admin-api/sessions
     */
    createSessions: (
      data: SirloinCreateSessionByAdminRequest,
      params: RequestParams = {},
    ) =>
      this.request<
        SirloinVerifyingSessionDto,
        VoloAbpHttpRemoteServiceErrorResponse
      >({
        path: `/admin-api/sessions`,
        method: "POST",
        body: data,
        type: "application/json",
        format: "json",
        ...params,
      }),

    /**
     * @description 前端使用 Admin 角色的 Bearer JWT。成功时同时创建并启用账户、绑定中智员工账号。账户名、邮箱、显示昵称和中智员工账号分别要求唯一，冲突时分别返回 SE:AccountNameInUsed、SE:EmailAddressInUsed、SE:UserDisplayNameInUsed 或 SE:UserStaffAccountInUsed。新用户随后使用开户邮箱走用户端验证码登录。
     *
     * @tags User
     * @name CreateUsers
     * @summary 创建普通用户及其登录账户。
     * @request POST:/admin-api/users
     * @secure
     */
    createUsers: (data: SirloinCreateUserRequest, params: RequestParams = {}) =>
      this.request<
        SirloinUserDto,
        VoloAbpHttpRemoteServiceErrorResponse | void
      >({
        path: `/admin-api/users`,
        method: "POST",
        body: data,
        secure: true,
        type: "application/json",
        format: "json",
        ...params,
      }),

    /**
     * @description 前端使用 Admin 角色的 Bearer JWT。用管理端用户详情返回的 sirloinAccountId 查询登录账户，响应包含邮箱和是否禁用。
     *
     * @tags Account
     * @name GetAccountsById
     * @summary 查询指定登录账户。
     * @request GET:/admin-api/accounts/{id}
     * @secure
     */
    getAccountsById: (id: string, params: RequestParams = {}) =>
      this.request<
        SirloinAccountDto,
        void | VoloAbpHttpRemoteServiceErrorResponse
      >({
        path: `/admin-api/accounts/${id}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 使用有效的 Bearer JWT。管理端和用户端路径均读取该令牌的会话声明，只返回调用者自己的会话。响应可用于确认角色和当前会话的到期时间。
     *
     * @tags My
     * @name GetMySession
     * @summary 查询当前 JWT 对应的会话。
     * @request GET:/admin-api/my/session
     * @secure
     */
    getMySession: (params: RequestParams = {}) =>
      this.request<
        SirloinSessionDto,
        void | VoloAbpHttpRemoteServiceErrorResponse
      >({
        path: `/admin-api/my/session`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 前端使用 Admin 角色的 Bearer JWT。按用户创建时间降序排列，同一创建时间按用户 ID 降序排列。 列表包含账户已停用的用户。使用列表项的 id 查询用户详情，使用 sirloinAccountId 调用现有账户停用或启用接口。 关联账户缺失时 account 为 null，前端应禁用账户启停操作。
     *
     * @tags User
     * @name GetUsers
     * @summary 分页查询普通用户及其登录账户。
     * @request GET:/admin-api/users
     * @secure
     */
    getUsers: (
      query?: {
        /**
         * 本页最多返回的用户数，范围 1 至 100，默认 20。
         * @format int32
         * @min 1
         * @max 100
         * @default 20
         */
        maxResultCount?: number;
        /**
         * 需要跳过的用户数，非负整数，默认 0。
         * @format int32
         * @min 0
         * @max 2147483647
         * @default 0
         */
        skipCount?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<
        SirloinAdminUserListResultDto,
        VoloAbpHttpRemoteServiceErrorResponse | void
      >({
        path: `/admin-api/users`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 前端使用 Admin 角色的 Bearer JWT。响应保留基础用户资料并提供关联登录账户及 lastLoginTime。从未成功登录时 lastLoginTime 为 null。 账户存在时，使用 sirloinAccountId 调用现有账户停用或启用接口。关联账户缺失时 account 为 null，前端应禁用账户启停操作。
     *
     * @tags User
     * @name GetUsersById
     * @summary 查询指定普通用户的资料及最近成功登录时间。
     * @request GET:/admin-api/users/{id}
     * @secure
     */
    getUsersById: (id: string, params: RequestParams = {}) =>
      this.request<
        SirloinAdminUserDetailDto,
        void | VoloAbpHttpRemoteServiceErrorResponse
      >({
        path: `/admin-api/users/${id}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),
  };
}
