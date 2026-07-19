/** 用户资料编辑弹窗 — 昵称/头像/简介 */
import { useState, useEffect } from 'react';
import { Modal, Form, Input, Button, Typography, App, Avatar, Space, Tooltip } from 'antd';
import { UserOutlined, EditOutlined, CheckOutlined } from '@ant-design/icons';
import { useAuthStore } from '../../store/authStore';
import * as authApi from '../../api/auth';

const { Text } = Typography;
const { TextArea } = Input;

interface ProfileEditModalProps {
  open: boolean;
  onClose: () => void;
}

const BLUE = '#3050FF';

const AVATAR_COLORS = [
  '#3050FF', '#10B981', '#F59E0B', '#EF4444',
  '#8B5CF6', '#EC4899', '#06B6D4', '#F97316',
];

const AVATAR_ICONS = ['💡', '🚀', '🤖', '🎯', '💻', '📚', '⚡', '🎨'];

export default function ProfileEditModal({ open, onClose }: ProfileEditModalProps) {
  const { user, setAuth } = useAuthStore();
  const [nickname, setNickname] = useState('');
  const [bio, setBio] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('');
  const [loading, setLoading] = useState(false);
  const { message } = App.useApp();

  useEffect(() => {
    if (user && open) {
      setNickname(user.nickname || '');
      setBio(user.bio || '');
      // 从 avatar_url 解析颜色和图标
      if (user.avatar_url) {
        try {
          const parsed = JSON.parse(user.avatar_url);
          setSelectedColor(parsed.color || AVATAR_COLORS[0]);
          setSelectedIcon(parsed.icon || AVATAR_ICONS[0]);
        } catch {
          setSelectedColor(AVATAR_COLORS[0]);
          setSelectedIcon(AVATAR_ICONS[0]);
        }
      } else {
        setSelectedColor(AVATAR_COLORS[0]);
        setSelectedIcon(AVATAR_ICONS[0]);
      }
    }
  }, [user, open]);

  const handleSave = async () => {
    setLoading(true);
    try {
      const avatarData = JSON.stringify({ color: selectedColor, icon: selectedIcon });
      const updatedUser = await authApi.updateProfile({
        nickname: nickname.trim() || undefined,
        avatar_url: avatarData,
        bio: bio.trim() || undefined,
      });
      // 更新 auth store 中的用户信息
      const token = localStorage.getItem('token');
      if (token) {
        setAuth(token, updatedUser);
      }
      message.success('资料更新成功');
      onClose();
    } catch (err: any) {
      message.error(err.response?.data?.detail || '更新失败');
    } finally {
      setLoading(false);
    }
  };

  const name = nickname || user?.username || '用户';

  return (
    <Modal
      open={open}
      onCancel={onClose}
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
      <div style={{
        height: 4,
        background: 'linear-gradient(90deg, #3050FF, #4B6BFF, #6366F1)',
      }} />

      <div style={{ padding: '32px 32px 28px' }}>
        {/* 头像预览区 */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <div style={{
              width: 80,
              height: 80,
              borderRadius: 20,
              background: `linear-gradient(135deg, ${selectedColor}, ${selectedColor}dd)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 36,
              boxShadow: `0 4px 20px ${selectedColor}44`,
              transition: 'all 0.3s',
            }}>
              {selectedIcon}
            </div>
            <div style={{
              position: 'absolute',
              bottom: -2,
              right: -2,
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: BLUE,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid #fff',
            }}>
              <EditOutlined style={{ color: '#fff', fontSize: 12 }} />
            </div>
          </div>
          <Text style={{ color: '#0F172A', fontSize: 18, fontWeight: 700, display: 'block', marginTop: 12 }}>
            {name}
          </Text>
          <Text style={{ color: '#94A3B8', fontSize: 13 }}>
            @{user?.username}
          </Text>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* 头像图标选择 */}
          <div>
            <Text style={{ color: '#64748B', fontSize: 13, marginBottom: 8, display: 'block' }}>
              头像图标
            </Text>
            <Space wrap size={8}>
              {AVATAR_ICONS.map((icon) => (
                <Tooltip key={icon} title={icon}>
                  <div
                    onClick={() => setSelectedIcon(icon)}
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 12,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 20,
                      cursor: 'pointer',
                      background: selectedIcon === icon ? `${selectedColor}18` : '#F8FAFC',
                      border: selectedIcon === icon ? `2px solid ${selectedColor}` : '1px solid #E2E8F0',
                      transition: 'all 0.2s',
                    }}
                  >
                    {icon}
                  </div>
                </Tooltip>
              ))}
            </Space>
          </div>

          {/* 头像颜色选择 */}
          <div>
            <Text style={{ color: '#64748B', fontSize: 13, marginBottom: 8, display: 'block' }}>
              头像颜色
            </Text>
            <Space wrap size={8}>
              {AVATAR_COLORS.map((color) => (
                <div
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    background: color,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: selectedColor === color ? '3px solid #fff' : 'none',
                    boxShadow: selectedColor === color
                      ? `0 0 0 2px ${color}`
                      : '0 1px 4px rgba(0,0,0,0.1)',
                    transition: 'all 0.2s',
                  }}
                >
                  {selectedColor === color && (
                    <CheckOutlined style={{ color: '#fff', fontSize: 14 }} />
                  )}
                </div>
              ))}
            </Space>
          </div>

          {/* 昵称 */}
          <div>
            <Text style={{ color: '#64748B', fontSize: 13, marginBottom: 6, display: 'block' }}>
              昵称
            </Text>
            <Input
              prefix={<UserOutlined style={{ color: '#94A3B8' }} />}
              placeholder="设置昵称（留空使用用户名）"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              style={{
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: 12,
                height: 48,
                color: '#0F172A',
              }}
            />
          </div>

          {/* 简介 */}
          <div>
            <Text style={{ color: '#64748B', fontSize: 13, marginBottom: 6, display: 'block' }}>
              个人简介
            </Text>
            <TextArea
              placeholder="写一句话介绍自己..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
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
            onClick={onClose}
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
            onClick={handleSave}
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
            保存资料
          </Button>
        </div>
      </div>
    </Modal>
  );
}
