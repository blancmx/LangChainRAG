/** 新建对话弹窗 — 自定义命名 + 备注 */
import { useState } from 'react';
import { Modal, Input, Button, Typography, App } from 'antd';
import { MessageOutlined } from '@ant-design/icons';
import * as chatApi from '../../api/chat';

const { Text } = Typography;

interface NewConversationModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (conv: { id: number; title: string }) => void;
}

const BLUE = '#3050FF';

export default function NewConversationModal({ open, onClose, onCreated }: NewConversationModalProps) {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const { message } = App.useApp();

  const handleCreate = async () => {
    const finalTitle = title.trim() || '新对话';
    setLoading(true);
    try {
      const conv = await chatApi.createConversation(finalTitle, notes.trim() || undefined);
      message.success('对话创建成功');
      onClose();
      onCreated(conv);
    } catch {
      message.error('创建失败');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setTitle('');
    setNotes('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onCancel={handleClose}
      footer={null}
      width={440}
      centered
      destroyOnClose
      styles={{
        content: {
          background: '#FFFFFF',
          borderRadius: 20,
          border: '1px solid #E2E8F0',
          boxShadow: '0 32px 80px rgba(0,0,0,0.12)',
          padding: 0,
          overflow: 'hidden',
        },
        mask: {
          background: 'rgba(15, 23, 42, 0.5)',
          backdropFilter: 'blur(8px)',
        },
      }}
    >
      {/* 顶部蓝色装饰 */}
      <div style={{
        height: 4,
        background: 'linear-gradient(90deg, #3050FF, #4B6BFF, #6366F1)',
      }} />

      <div style={{ padding: '32px 32px 28px' }}>
        {/* 图标 */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{
            width: 56,
            height: 56,
            borderRadius: 16,
            background: 'linear-gradient(135deg, #3050FF, #4B6BFF)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 12px',
            boxShadow: '0 4px 16px rgba(48, 80, 255, 0.3)',
          }}>
            <MessageOutlined style={{ fontSize: 26, color: '#fff' }} />
          </div>
          <Text style={{ color: '#0F172A', fontSize: 20, fontWeight: 700 }}>
            新建对话
          </Text>
          <div style={{ color: '#94A3B8', fontSize: 13, marginTop: 4 }}>
            设置对话名称和备注信息
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* 对话名称 */}
          <div>
            <Text style={{ color: '#64748B', fontSize: 13, marginBottom: 6, display: 'block' }}>
              对话名称
            </Text>
            <Input
              prefix={<MessageOutlined style={{ color: '#94A3B8' }} />}
              placeholder="输入对话名称（留空自动生成）"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onPressEnter={handleCreate}
              style={{
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: 12,
                height: 48,
                color: '#0F172A',
              }}
            />
          </div>

          {/* 备注 */}
          <div>
            <Text style={{ color: '#64748B', fontSize: 13, marginBottom: 6, display: 'block' }}>
              备注（可选）
            </Text>
            <Input.TextArea
              placeholder="添加备注说明..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              maxLength={200}
              showCount
              style={{
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: 12,
                color: '#0F172A',
                resize: 'none',
              }}
            />
          </div>
        </div>

        {/* 按钮 */}
        <div style={{ display: 'flex', gap: 12, marginTop: 28 }}>
          <Button
            onClick={handleClose}
            block
            style={{
              height: 48,
              borderRadius: 12,
              fontSize: 15,
              border: '1px solid #E2E8F0',
              color: '#64748B',
            }}
          >
            取消
          </Button>
          <Button
            type="primary"
            onClick={handleCreate}
            loading={loading}
            block
            style={{
              height: 48,
              borderRadius: 12,
              fontSize: 15,
              fontWeight: 600,
              background: BLUE,
              border: 'none',
              boxShadow: '0 4px 20px rgba(48, 80, 255, 0.35)',
            }}
          >
            创建对话
          </Button>
        </div>
      </div>
    </Modal>
  );
}
