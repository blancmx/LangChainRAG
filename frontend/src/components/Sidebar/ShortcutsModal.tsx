/** 快捷键说明弹窗 */
import { Modal, Typography, Space, Divider } from 'antd';
import { OrderedListOutlined } from '@ant-design/icons';

const { Text, Title } = Typography;

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

interface ShortcutGroup {
  group: string;
  items: { keys: string[]; desc: string }[];
}

const GROUPS: ShortcutGroup[] = [
  {
    group: '聊天',
    items: [
      { keys: ['Enter'], desc: '发送消息' },
      { keys: ['Shift', 'Enter'], desc: '换行' },
    ],
  },
  {
    group: '侧边栏',
    items: [
      { keys: ['Ctrl', 'B'], desc: '切换侧边栏折叠' },
      { keys: ['Ctrl', 'N'], desc: '新建对话' },
      { keys: ['/'], desc: '聚焦搜索框' },
    ],
  },
  {
    group: '导航',
    items: [
      { keys: ['Ctrl', 'K'], desc: '搜索对话 / 快捷操作' },
      { keys: ['Escape'], desc: '关闭弹窗 / 取消' },
    ],
  },
  {
    group: '通用',
    items: [
      { keys: ['Ctrl', 'D'], desc: '切换深色模式' },
      { keys: ['?'], desc: '显示此帮助' },
    ],
  },
];

export default function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  return (
    <Modal
      title={<><OrderedListOutlined style={{ marginRight: 8 }} />快捷键说明</>}
      open={open}
      onCancel={onClose}
      footer={null}
      width={500}
      centered
      destroyOnClose
    >
      <div style={{ padding: '8px 0' }}>
        {GROUPS.map((group, gi) => (
          <div key={gi}>
            {gi > 0 && <Divider style={{ margin: '12px 0' }} />}
            <Title level={5} style={{ color: '#3050FF', marginBottom: 12, fontSize: 13 }}>
              {group.group}
            </Title>
            {group.items.map((item, ii) => (
              <div
                key={ii}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '6px 0',
                }}
              >
                <Text style={{ color: '#64748B', fontSize: 13 }}>{item.desc}</Text>
                <Space size={4}>
                  {item.keys.map((key, ki) => (
                    <span key={ki}>
                      {ki > 0 && <Text style={{ color: '#CBD5E1', margin: '0 2px' }}>+</Text>}
                      <kbd style={{
                        display: 'inline-block',
                        padding: '2px 8px',
                        fontSize: 12,
                        fontFamily: 'inherit',
                        background: '#F1F5F9',
                        border: '1px solid #E2E8F0',
                        borderRadius: 6,
                        color: '#0F172A',
                        fontWeight: 500,
                        minWidth: 28,
                        textAlign: 'center',
                      }}>
                        {key}
                      </kbd>
                    </span>
                  ))}
                </Space>
              </div>
            ))}
          </div>
        ))}
      </div>
    </Modal>
  );
}
