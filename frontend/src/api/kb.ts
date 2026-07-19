/** 知识库 API */
import client from './client';
import type { DocumentPage, DocumentItem, KBStats } from '../types';

export async function getDocuments(page = 1, pageSize = 20): Promise<DocumentPage> {
  const res = await client.get('/kb/documents', { params: { page, page_size: pageSize } });
  return res.data;
}

export async function uploadDocuments(files: File[]): Promise<{ results: any[] }> {
  const formData = new FormData();
  files.forEach((f) => formData.append('files', f));
  const res = await client.post('/kb/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}

export async function deleteDocument(id: number): Promise<void> {
  await client.delete(`/kb/documents/${id}`);
}

export async function getDocumentDetail(id: number): Promise<DocumentItem> {
  const res = await client.get(`/kb/documents/${id}`);
  return res.data;
}

export async function getKBStats(): Promise<KBStats> {
  const res = await client.get('/kb/stats');
  return res.data;
}

export async function reindexAll(): Promise<void> {
  await client.post('/kb/reindex');
}
