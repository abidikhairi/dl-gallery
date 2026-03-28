import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Table, Button, Tag, Popconfirm, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { adminApi } from '../../api/adminApi';
import type { Playlist, Page as PageType } from '../../types';

export default function AdminPlaylistsPage() {
  const [data, setData] = useState<PageType<Playlist> | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);

  const load = async (p = 0) => {
    setLoading(true);
    try {
      const res = await adminApi.getPlaylists({ page: p, size: 20 });
      setData(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(page); }, [page]);

  const handleDelete = async (id: number) => {
    await adminApi.deletePlaylist(id);
    message.success('Playlist deleted');
    load(page);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'Lora', serif", fontSize: 24 }}>Playlists</h1>
        <Link to="/admin/playlists/new">
          <Button type="primary" icon={<PlusOutlined />} style={{ background: 'var(--ink)' }}>
            New Playlist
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
          { title: 'Title', dataIndex: 'title' },
          {
            title: 'Status',
            dataIndex: 'status',
            render: (status: string) => (
              <Tag color={status === 'PUBLISHED' ? 'success' : 'warning'}>
                {status}
              </Tag>
            ),
          },
          {
            title: 'Tags',
            dataIndex: 'tags',
            render: (tags: { name: string }[]) => tags?.map(t => <Tag key={t.name}>{t.name}</Tag>),
          },
          {
            title: 'Summaries',
            render: (_: unknown, record: Playlist) => record.summaries?.length || 0,
          },
          {
            title: 'Actions',
            width: 120,
            render: (_: unknown, record: Playlist) => (
              <div style={{ display: 'flex', gap: 8 }}>
                <Link to={`/admin/playlists/${record.id}/edit`}>
                  <Button size="small" icon={<EditOutlined />} />
                </Link>
                <Popconfirm title="Delete this playlist?" onConfirm={() => handleDelete(record.id)}>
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
