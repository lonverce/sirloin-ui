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

export type ArrangementsDetailData = SirloinArrangementsArrangementDto;

export type ArrangementsListData =
  VoloAbpApplicationDtosPagedResultDto1SirloinArrangementsArrangementListDtoSirloinApplicationContractsVersion0100CultureNeutralPublicKeyTokenNull;

export type ArrangementsReloadCreateData = any;

export type ArrangementsUpdateData = SirloinArrangementsArrangementDto;

export type MyAccountListData = SirloinAccountsSirloinAccountDto;

export type MySessionListData = SirloinSessionsSirloinSessionDto;

export type MyUserListData = SirloinUsersSirloinUserDto;

export type SessionsCreateData = SirloinSessionsSirloinVerifyingSessionDto;

export type SessionsVerificationCreateData =
  SirloinSessionsSirloinSessionVerifyResult;

export interface SirloinAccountsSirloinAccountDto {
  disabled?: boolean;
  emailAddress: string | null;
  /** @format uuid */
  id?: string;
  name: string | null;
}

export interface SirloinArrangementsArrangementDto {
  baseItems: SirloinArrangementsBaseItemDto[] | null;
  brand: string | null;
  /** @format date-time */
  creationTime: string;
  /** @format uuid */
  id?: string;
  /** @format date-time */
  lastModificationTime?: string | null;
  mapItems: SirloinArrangementsMapItemDto[] | null;
  offItems: SirloinArrangementsOffItemDto[] | null;
  /** @format uuid */
  sirloinUserId: string;
  storeId: string | null;
  storeName: string | null;
}

export interface SirloinArrangementsArrangementListDto {
  brand: string | null;
  /** @format date-time */
  creationTime: string;
  /** @format uuid */
  id?: string;
  /** @format date-time */
  lastModificationTime?: string | null;
  /** @format uuid */
  sirloinUserId: string;
  storeId: string | null;
  storeName: string | null;
}

export interface SirloinArrangementsBaseItemDto {
  from: string | null;
  /** @format uuid */
  id?: string;
  name: string | null;
  to: string | null;
}

export interface SirloinArrangementsMapItemDto {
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

export interface SirloinArrangementsOffItemDto {
  /** @format uuid */
  id?: string;
  name: string | null;
}

export interface SirloinArrangementsUpdateArrangementRequest {
  mapItems: SirloinArrangementsUpsertMapItemDto[] | null;
  offItems: SirloinArrangementsUpsertOffItemDto[] | null;
}

export interface SirloinArrangementsUpsertMapItemDto {
  /** @format uuid */
  baseItemId?: string;
  isAutoAddByPost?: boolean;
  /** @format float */
  postOt?: number | null;
  /** @format float */
  preOt?: number | null;
  supportAutoAdd?: boolean;
}

export interface SirloinArrangementsUpsertOffItemDto {
  name: string | null;
}

export interface SirloinSessionsCreateSessionByUserRequest {
  /**
   * @format email
   * @maxLength 256
   */
  emailAddress: string | null;
}

export interface SirloinSessionsSessionVerifyRequest {
  verifyCode: string | null;
}

/** @format int32 */
export enum SirloinSessionsSirloinSessionCreateType {
  Value0 = 0,
  Value1 = 1,
  Value2 = 2,
}

export interface SirloinSessionsSirloinSessionDto {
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

/** @format int32 */
export enum SirloinSessionsSirloinSessionStatus {
  Value0 = 0,
  Value1 = 1,
  Value2 = 2,
  Value3 = 3,
}

export interface SirloinSessionsSirloinSessionVerifyResult {
  /** @format date-time */
  expiresAt?: string;
}

export interface SirloinSessionsSirloinVerifyingSessionDto {
  /** @format date-time */
  creationTime?: string;
  /** @format date-time */
  expirationTime?: string;
  /** @format uuid */
  id?: string;
  status?: SirloinSessionsSirloinSessionStatus;
}

export interface SirloinUsersSirloinUserDto {
  displayName: string | null;
  /** @format uuid */
  id?: string;
  /** @format uuid */
  sirloinAccountId?: string;
  staffAccount: string | null;
}

export interface VoloAbpApplicationDtosPagedResultDto1SirloinArrangementsArrangementListDtoSirloinApplicationContractsVersion0100CultureNeutralPublicKeyTokenNull {
  items?: SirloinArrangementsArrangementListDto[] | null;
  /** @format int64 */
  totalCount?: number;
}

export namespace UserApi {
  /**
   * No description
   * @tags Arrangement
   * @name ArrangementsDetail
   * @request GET:/user-api/arrangements/{id}
   * @secure
   * @response `200` `ArrangementsDetailData` OK
   */
  export namespace ArrangementsDetail {
    export type RequestParams = {
      /** @format uuid */
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = ArrangementsDetailData;
  }

  /**
   * No description
   * @tags Arrangement
   * @name ArrangementsList
   * @request GET:/user-api/arrangements
   * @secure
   * @response `200` `ArrangementsListData` OK
   */
  export namespace ArrangementsList {
    export type RequestParams = {};
    export type RequestQuery = {
      /**
       * @format int32
       * @min 1
       * @max 2147483647
       */
      MaxResultCount?: number;
      /**
       * @format int32
       * @min 0
       * @max 2147483647
       */
      SkipCount?: number;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = ArrangementsListData;
  }

  /**
   * No description
   * @tags Arrangement
   * @name ArrangementsReloadCreate
   * @request POST:/user-api/arrangements/reload
   * @secure
   * @response `200` `ArrangementsReloadCreateData` OK
   */
  export namespace ArrangementsReloadCreate {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = ArrangementsReloadCreateData;
  }

  /**
   * No description
   * @tags Arrangement
   * @name ArrangementsUpdate
   * @request PUT:/user-api/arrangements/{id}
   * @secure
   * @response `200` `ArrangementsUpdateData` OK
   */
  export namespace ArrangementsUpdate {
    export type RequestParams = {
      /** @format uuid */
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = SirloinArrangementsUpdateArrangementRequest;
    export type RequestHeaders = {};
    export type ResponseBody = ArrangementsUpdateData;
  }

  /**
   * No description
   * @tags My
   * @name MyAccountList
   * @request GET:/user-api/my/account
   * @secure
   * @response `200` `MyAccountListData` OK
   */
  export namespace MyAccountList {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = MyAccountListData;
  }

  /**
   * No description
   * @tags My
   * @name MySessionList
   * @request GET:/user-api/my/session
   * @secure
   * @response `200` `MySessionListData` OK
   */
  export namespace MySessionList {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = MySessionListData;
  }

  /**
   * No description
   * @tags My
   * @name MyUserList
   * @request GET:/user-api/my/user
   * @secure
   * @response `200` `MyUserListData` OK
   */
  export namespace MyUserList {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = MyUserListData;
  }

  /**
   * No description
   * @tags Session
   * @name SessionsCreate
   * @request POST:/user-api/sessions
   * @secure
   * @response `200` `SessionsCreateData` OK
   */
  export namespace SessionsCreate {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = SirloinSessionsCreateSessionByUserRequest;
    export type RequestHeaders = {};
    export type ResponseBody = SessionsCreateData;
  }

  /**
   * No description
   * @tags Session
   * @name SessionsVerificationCreate
   * @request POST:/user-api/sessions/{id}/verification
   * @secure
   * @response `200` `SessionsVerificationCreateData` OK
   */
  export namespace SessionsVerificationCreate {
    export type RequestParams = {
      /** @format uuid */
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = SirloinSessionsSessionVerifyRequest;
    export type RequestHeaders = {};
    export type ResponseBody = SessionsVerificationCreateData;
  }
}

import type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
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
      const propertyContent: unknown[] =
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
  }: FullRequestParams): Promise<AxiosResponse<T>> => {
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

    return this.instance.request({
      ...requestParams,
      headers: {
        ...(requestParams.headers || {}),
        ...(type ? { "Content-Type": type } : {}),
      },
      params: query,
      responseType: responseFormat,
      data: body,
      url: path,
    });
  };
}

/**
 * @title User API
 * @version v1
 */
export class Api<
  SecurityDataType extends unknown,
> extends HttpClient<SecurityDataType> {
  userApi = {
    /**
     * No description
     *
     * @tags Arrangement
     * @name ArrangementsDetail
     * @request GET:/user-api/arrangements/{id}
     * @secure
     * @response `200` `ArrangementsDetailData` OK
     */
    arrangementsDetail: (id: string, params: RequestParams = {}) =>
      this.request<ArrangementsDetailData, any>({
        path: `/user-api/arrangements/${id}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Arrangement
     * @name ArrangementsList
     * @request GET:/user-api/arrangements
     * @secure
     * @response `200` `ArrangementsListData` OK
     */
    arrangementsList: (
      query?: {
        /**
         * @format int32
         * @min 1
         * @max 2147483647
         */
        MaxResultCount?: number;
        /**
         * @format int32
         * @min 0
         * @max 2147483647
         */
        SkipCount?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<ArrangementsListData, any>({
        path: `/user-api/arrangements`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Arrangement
     * @name ArrangementsReloadCreate
     * @request POST:/user-api/arrangements/reload
     * @secure
     * @response `200` `ArrangementsReloadCreateData` OK
     */
    arrangementsReloadCreate: (params: RequestParams = {}) =>
      this.request<ArrangementsReloadCreateData, any>({
        path: `/user-api/arrangements/reload`,
        method: "POST",
        secure: true,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Arrangement
     * @name ArrangementsUpdate
     * @request PUT:/user-api/arrangements/{id}
     * @secure
     * @response `200` `ArrangementsUpdateData` OK
     */
    arrangementsUpdate: (
      id: string,
      data: SirloinArrangementsUpdateArrangementRequest,
      params: RequestParams = {},
    ) =>
      this.request<ArrangementsUpdateData, any>({
        path: `/user-api/arrangements/${id}`,
        method: "PUT",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags My
     * @name MyAccountList
     * @request GET:/user-api/my/account
     * @secure
     * @response `200` `MyAccountListData` OK
     */
    myAccountList: (params: RequestParams = {}) =>
      this.request<MyAccountListData, any>({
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
     * @name MySessionList
     * @request GET:/user-api/my/session
     * @secure
     * @response `200` `MySessionListData` OK
     */
    mySessionList: (params: RequestParams = {}) =>
      this.request<MySessionListData, any>({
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
     * @name MyUserList
     * @request GET:/user-api/my/user
     * @secure
     * @response `200` `MyUserListData` OK
     */
    myUserList: (params: RequestParams = {}) =>
      this.request<MyUserListData, any>({
        path: `/user-api/my/user`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Session
     * @name SessionsCreate
     * @request POST:/user-api/sessions
     * @secure
     * @response `200` `SessionsCreateData` OK
     */
    sessionsCreate: (
      data: SirloinSessionsCreateSessionByUserRequest,
      params: RequestParams = {},
    ) =>
      this.request<SessionsCreateData, any>({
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
     * @tags Session
     * @name SessionsVerificationCreate
     * @request POST:/user-api/sessions/{id}/verification
     * @secure
     * @response `200` `SessionsVerificationCreateData` OK
     */
    sessionsVerificationCreate: (
      id: string,
      data: SirloinSessionsSessionVerifyRequest,
      params: RequestParams = {},
    ) =>
      this.request<SessionsVerificationCreateData, any>({
        path: `/user-api/sessions/${id}/verification`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),
  };
}
