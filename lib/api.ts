import { Platform } from 'react-native';

type JsonBody = Record<string, unknown> | Array<unknown> | string | number | boolean | null;

const explicitApiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();

function getDefaultApiBaseUrl() {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:4100`;
  }

  return 'http://127.0.0.1:4100';
}

const apiBaseUrl = (explicitApiBaseUrl && explicitApiBaseUrl.length
  ? explicitApiBaseUrl
  : getDefaultApiBaseUrl()
).replace(/\/+$/, '');

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, init);

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed with status ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function apiGet<T>(path: string) {
  return request<T>(path);
}

export function apiPost<T>(path: string, body?: JsonBody) {
  return request<T>(path, {
    method: 'POST',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

export function apiDelete(path: string) {
  return request<void>(path, {
    method: 'DELETE',
  });
}

export function getApiBaseUrl() {
  return apiBaseUrl;
}
