/** 格式化工具 */
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';

dayjs.extend(utc);
dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

/**
 * 将后端返回的时间字符串标准化为带时区信息
 * 后端 SQLite 存储的 UTC 时间可能不带时区标记，需手动补上
 */
function normalizeTime(time: string): string {
  if (!time) return time;
  // 如果已经有时区信息（Z、+、- 偏移），直接返回
  if (/[Zz]|[\+\-]\d{2}:\d{2}$/.test(time)) return time;
  // 否则视为 UTC 时间，追加 Z
  return time.endsWith('Z') ? time : time + 'Z';
}

export function formatTime(time: string): string {
  const d = dayjs.utc(normalizeTime(time)).local();
  const now = dayjs();
  if (now.diff(d, 'day') < 1) {
    return d.format('HH:mm');
  }
  if (now.diff(d, 'year') < 1) {
    return d.format('MM-DD HH:mm');
  }
  return d.format('YYYY-MM-DD HH:mm');
}

export function formatRelativeTime(time: string): string {
  return dayjs.utc(normalizeTime(time)).local().fromNow();
}

export function formatTimeShort(time: string): string {
  return dayjs.utc(normalizeTime(time)).local().format('HH:mm');
}

/**
 * 将对话时间归类为分组标签
 */
export function getConversationGroup(time: string): string {
  const d = dayjs.utc(normalizeTime(time)).local();
  const now = dayjs();
  const diffDays = now.diff(d, 'day');

  if (diffDays === 0) return '今天';
  if (diffDays === 1) return '昨天';
  if (diffDays <= 7) return '最近七天';
  if (diffDays <= 30) return '最近一个月';
  return '更早';
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}
