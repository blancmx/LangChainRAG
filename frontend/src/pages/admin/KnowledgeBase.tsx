/** 知识库管理页面（管理员） */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Layout, Typography, Button, Table, Upload, Space, Statistic, Card, Row, Col,
  App, Popconfirm, Tag, Modal,
} from 'antd';
import {
  UploadOutlined, DeleteOutlined, ReloadOutlined, ArrowLeftOutlined,
  InboxOutlined, FileTextOutlined,
} from '@ant-design/icons';
import * as kbApi from '../../api/kb';
import type { DocumentItem, KBStats } from '../../types';
import { formatFileSize, formatTime } from '../../utils/format';

const { Header, Content } = Layout;
const { Title, Text } = Typography;
const { Dragger } = Upload;

export default function KnowledgeBase() {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [stats, setStats] = useState<KBStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [reloading, setReloading] = useState(false);
  const { message } = App.useApp();

  const loadData = async () => {
    setLoading(true);
    try {
      const [docRes, statsRes] = await Promise.all([
        kbApi.getDocuments(page),
        kbApi.getKBStats(),
      ]);
      setDocuments(docRes.items);
      setTotal(docRes.total);
      setStats(statsRes);
    } catch {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const handleUpload = async (files: File[]) => {
    try {
      const res = await kbApi.uploadDocuments(files);
      const successCount = res.results.filter((r) => r.status !== 'error').length;
      const failCount = res.results.filter((r) => r.status === 'error').length;
      if (successCount > 0) message.success(`${successCount} 个文件上传成功，正在处理中...`);
      if (failCount > 0) message.warning(`${failCount} 个文件上传失败`);
      setUploadOpen(false);
      loadData();
    } catch (err: any) {
      message.error(err.response?.data?.detail || '上传失败');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await kbApi.deleteDocument(id);
      message.success('删除成功');
      loadData();
    } catch {
      message.error('删除失败');
    }
  };

  const handleReindex = async () => {
    setReloading(true);
    try {
      await kbApi.reindexAll();
      message.success('已触发全部重新索引');
      setTimeout(loadData, 1000);
    } catch {
      message.error('重新索引失败');
    } finally {
      setReloading(false);
    }
  };

  const statusColors: Record<string, string> = {
    ready: 'success',
    processing: 'processing',
    failed: 'error',
  };

  const columns = [
    {
      title: '文件名',
      dataIndex: 'filename',
      key: 'filename',
      ellipsis: true,
      render: (name: string) => (
        <Space>
          <FileTextOutlined />
          <Text>{name}</Text>
        </Space>
      ),
    },
    { title: '类型', dataIndex: 'file_type', key: 'file_type', width: 80 },
    {
      title: '大小',
      dataIndex: 'file_size',
      key: 'file_size',
      width: 100,
      render: (size: number) => formatFileSize(size),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: string) => (
        <Tag color={statusColors[status] || 'default'}>
          {status === 'ready' ? '就绪' : status === 'processing' ? '处理中' : '失败'}
        </Tag>
      ),
    },
    {
      title: '分块数',
      dataIndex: 'chunk_count',
      key: 'chunk_count',
      width: 80,
    },
    {
      title: '上传时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 160,
      render: (t: string) => formatTime(t),
    },
    {
      title: '操作',
      key: 'actions',
      width: 80,
      render: (_: any, record: DocumentItem) => (
        <Popconfirm
          title="确定删除此文档？"
          onConfirm={() => handleDelete(record.id)}
        >
          <Button type="link" danger icon={<DeleteOutlined />} />
        </Popconfirm>
      ),
    },
  ];

  return (
    <Layout style={{ height: '100vh' }}>
      <Header style={{ background: '#fff', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', padding: '0 24px' }}>
        <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/chat')} style={{ marginRight: 16 }}>
          返回问答
        </Button>
        <Title level={4} style={{ margin: 0, flex: 1 }}>📚 知识库管理</Title>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={handleReindex} loading={reloading}>
            全部重新索引
          </Button>
          <Button type="primary" icon={<UploadOutlined />} onClick={() => setUploadOpen(true)}>
            上传文档
          </Button>
        </Space>
      </Header>
      <Content style={{ padding: 24, overflow: 'auto' }}>
        {/* 统计卡片 */}
        {stats && (
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col span={6}>
              <Card><Statistic title="文档总数" value={stats.total_documents} prefix={<FileTextOutlined />} /></Card>
            </Col>
            <Col span={6}>
              <Card><Statistic title="知识块总数" value={stats.total_chunks} /></Card>
            </Col>
            <Col span={4}>
              <Card><Statistic title="就绪" value={stats.ready_count} valueStyle={{ color: '#52c41a' }} /></Card>
            </Col>
            <Col span={4}>
              <Card><Statistic title="处理中" value={stats.processing_count} valueStyle={{ color: '#1677ff' }} /></Card>
            </Col>
            <Col span={4}>
              <Card><Statistic title="失败" value={stats.failed_count} valueStyle={{ color: '#ff4d4f' }} /></Card>
            </Col>
          </Row>
        )}

        {/* 文档列表 */}
        <Card title="文档列表" bodyStyle={{ padding: 0 }}>
          <Table
            dataSource={documents}
            columns={columns}
            rowKey="id"
            loading={loading}
            pagination={{
              current: page,
              pageSize: 20,
              total,
              onChange: setPage,
              showTotal: (t) => `共 ${t} 个文档`,
            }}
          />
        </Card>

        {/* 上传弹窗 */}
        <Modal
          title="上传文档"
          open={uploadOpen}
          onCancel={() => setUploadOpen(false)}
          footer={null}
          width={600}
        >
          <Dragger
            multiple
            accept=".pdf,.docx,.xlsx,.txt,.md"
            customRequest={({ file, onSuccess }) => {
              handleUpload([file as File]).then(() => onSuccess?.(null));
            }}
            showUploadList={true}
          >
            <p className="ant-upload-drag-icon">
              <InboxOutlined />
            </p>
            <p className="ant-upload-text">点击或拖拽文件到此区域上传</p>
            <p className="ant-upload-hint">
              支持 PDF、Word、Excel、TXT、Markdown 格式，单文件最大 50MB
            </p>
          </Dragger>
        </Modal>
      </Content>
    </Layout>
  );
}
