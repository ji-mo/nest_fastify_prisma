export interface IHttpResponse<T> {
  status: 'ok' | 'error';
  code: number;
  message: string;
  data?: T;
  timestamp: string;
}
