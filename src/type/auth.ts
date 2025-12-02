export interface ILoginResponse {
  access_token: string;
  user: {
    id: number;
    userId: string;
    userName: string;
    email: string;
  };
}
