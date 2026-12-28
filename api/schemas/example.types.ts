// Reference only: fictional shapes for ExampleApi; Bunkai's OpenAPI spec has no /api/example.

export interface CreateExampleRequest {
  email: string
  password: string
}

export interface CreateExampleResponse {
  user: { id: string, email: string }
  token?: string
}

export type GetExampleResponse = CreateExampleResponse;
