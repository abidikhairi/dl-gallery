import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Table, Button, Tag, Popconfirm, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { adminApi } from '../../api/adminApi';
import type { Summary, Page as PageType } from '../../types';

export default function AdminSummariesPage() {
  const [data, setData] = useState<PageType<Summary> | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);

  const load = async (p = 0) => {
    setLoading(true);
    try {
      const res = await adminApi.getSummaries({ page: p, size: 20 });
      setData(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(page); }, [page]);

  const handleDelete = async (id: number) => {
    await adminApi.deleteSummary(id);
    message.success('Summary deleted');
    load(page);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'Lora', serif", fontSize: 24 }}>Summaries</h1>
        <Link to="/admin/summaries/new">
          <Button type="primary" icon={<PlusOutlined />} style={{ background: 'var(--ink)' }}>
            New Summary
          </Button>
        </Link>
      </div>

      <Table
        dataSource={data?.content || []}
        loading={loading}
        rowKey="id"
        pagination={{
          current: (data?.page || 0) + 1,
          total: data?.totalElements || 0,
          pageSize: 20,
          onChange: (p) => setPage(p - 1),
          showSizeChanger: false,
        }}
        columns={[
          {
            title: 'Title',
            dataIndex: 'title',
            render: (title: string, record: Summary) => (
              <div>
                <strong>{record.shortTitle || title}</strong>
                {record.shortTitle && <div style={{ fontSize: 12, color: 'var(--muted)' }}>{title}</div>}
              </div>
            ),
          },
          { title: 'Authors', dataIndex: 'authors', ellipsis: true },
          {
            title: 'Venue/Year',
            render: (_: unknown, record: Summary) =>
              [record.venue, record.year].filter(Boolean).join(' '),
          },
          {
            title: 'Tags',
            dataIndex: 'tags',
            render: (tags: string[]) => tags?.map(t => <Tag key={t}>{t}</Tag>),
          },
          {
            title: 'Actions',
            width: 120,
            render: (_: unknown, record: Summary) => (
              <div style={{ display: 'flex', gap: 8 }}>
                <Link to={`/admin/summaries/${record.id}/edit`}>
                  <Button size="small" icon={<EditOutlined />} />
                </Link>
                <Popconfirm title="Delete this summary?" onConfirm={() => handleDelete(record.id)}>
                  <Button size="small" danger icon={<DeleteOutlined />} />
                </Popconfirm>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
