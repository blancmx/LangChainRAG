/** 系统信息弹窗 — 展示后端配置 & 服务器状态 */
import { useState, useEffect } from 'react';
import { Modal, Descriptions, Tag, Spin, Typography } from 'antd';
import {
  CloudServerOutlined, CodeOutlined, DatabaseOutlined,
  RocketOutlined, TeamOutlined,
} from '@ant-design/icons';
import * as systemApi from '../../api/system';

const { Text } = Typography;

interface SystemInfoModalProps {
  open: boolean;
  onClose: () => void;
}

const PROVIDER_LABELS: Record<string, string> = {
  openai: 'OpenAI',
  ollama: 'Ollama (本地)',
};

const PROVIDER_COLORS: Record<string, string> = {
  openai: '#10A37F',
  ollama: '#F5A623',
};

export default function SystemInfoModal({ open, onClose }: SystemInfoModalProps) {
  const [data, setData] = useState<systemApi.SystemInfo | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    systemApi.getSystemInfo()
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [open]);

  const fmtUptime = (seconds: number) => {
    const d = Math.floor(seconds / 86400);
    const h = Math.floor((seconds % 86400) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const parts: string[] = [];
    if (d > 0) parts.push(`${d} 天`);
    if (h > 0) parts.push(`${h} 小时`);
    parts.push(`${m} 分钟`);
    return parts.join(' ');
  };

  return (
    <Modal
      title={<><CloudServerOutlined style={{ marginRight: 8 }} />系统信息</>}
      open={open}
      onCancel={onClose}
      footer={null}
      width={520}
      centered
      destroyOnClose
    >
      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}><Spin /></div>
      ) : !data ? (
        <div style={{ textAlign: 'center', padding: 40, color: '#94A3B8' }}>加载失败</div>
      ) : (
        <Descriptions column={1} size="small" style={{ marginTop: 8 }}
          labelStyle={{ color: '#64748B', width: 130, paddingBottom: 12 }}
          contentStyle={{ paddingBottom: 12 }}
        >
          <Descriptions.Item label={<><CodeOutlined /> 系统版本</>}>
            <Text code>v{data.version}</Text>
          </Descriptions.Item>

          <Descriptions.Item label={<><RocketOutlined /> LLM 模型</>}>
            <Tag color={PROVIDER_COLORS[data.llm_provider] || 'default'}>
              {PROVIDER_LABELS[data.llm_provider] || data.llm_provider}
            </Tag>
            <Text style={{ marginLeft: 8, fontSize: 13 }}>{data.llm_model}</Text>
          </Descriptions.Item>

          <Descriptions.Item label={<><DatabaseOutlined /> 嵌入模型</>}>
            <Text style={{ fontSize: 13 }}>
              {data.embedding_provider === 'openai' ? 'OpenAI' : '本地'} / {data.embedding_model}
            </Text>
          </Descriptions.Item>

          <Descriptions.Item label={<><DatabaseOutlined /> 知识库文档</>}>
            <Text strong>{data.total_documents}</Text><Text style={{ color: '#94A3B8' }}> 篇</Text>
          </Descriptions.Item>

          {data.total_users > 0 && (
            <Descriptions.Item label={<><TeamOutlined /> 注册用户</>}>
              <Text strong>{data.total_users}</Text><Text style={{ color: '#94A3B8' }}> 人</Text>
            </Descriptions.Item>
          )}

          <Descriptions.Item label={<><CloudServerOutlined /> 运行时长</>}>
            {fmtUptime(data.server_uptime_seconds)}
          </Descriptions.Item>
        </Descriptions>
      )}
    </Modal>
  );
}
