/** Markdown 渲染配置 */
import type { Components } from 'react-markdown';

export const markdownComponents: Components = {
  // 表格样式
  table: ({ children }) => (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', width: '100%', border: '1px solid #d9d9d9' }}>
        {children}
      </table>
    </div>
  ),
  th: ({ children }) => (
    <th style={{ border: '1px solid #d9d9d9', padding: '8px 12px', background: '#fafafa', fontWeight: 600 }}>
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td style={{ border: '1px solid #d9d9d9', padding: '8px 12px' }}>
      {children}
    </td>
  ),
  // 代码块
  code: ({ className, children, ...props }) => {
    const isInline = !className;
    if (isInline) {
      return (
        <code style={{
          background: '#f5f5f5', padding: '2px 6px', borderRadius: 4,
          fontSize: '0.9em', fontFamily: 'monospace',
        }} {...props}>
          {children}
        </code>
      );
    }
    return (
      <pre style={{
        background: '#1e1e1e', color: '#d4d4d4', padding: 16, borderRadius: 8,
        overflowX: 'auto', fontSize: '0.9em',
      }}>
        <code className={className} {...props}>{children}</code>
      </pre>
    );
  },
  // 引用块
  blockquote: ({ children }) => (
    <blockquote style={{
      borderLeft: '4px solid #1677ff', margin: '12px 0',
      padding: '8px 16px', background: '#f0f5ff', borderRadius: '0 8px 8px 0',
    }}>
      {children}
    </blockquote>
  ),
};
