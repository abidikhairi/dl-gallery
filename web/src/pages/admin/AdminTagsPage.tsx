import { useEffect, useState } from 'react';
import { Table, Button, Input, Popconfirm, message, Space } from 'antd';
import { PlusOutlined, DeleteOutlined, EditOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { adminApi } from '../../api/adminApi';
import type { Tag } from '../../types';

export default function AdminTagsPage() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('');
  const [newName, setNewName] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getTags();
      setTags(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    await adminApi.createTag({ name: newName.trim() });
    setNewName('');
    message.success('Tag created');
    load();
  };

  const handleUpdate = async (id: number) => {
    await adminApi.updateTag(id, { name: editName, color: editColor || undefined });
    setEditingId(null);
    message.success('Tag updated');
    load();
  };

  const handleDelete = async (id: number) => {
    await adminApi.deleteTag(id);
    message.success('Tag deleted');
    load();
  };

  return (
    <div>
      <h1 style={{ fontFamily: "'Lora', serif", fontSize: 24, marginBottom: 24 }}>Tags</h1>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <Input
          placeholder="New tag name"
          value={newName}
          onChange={e => setNewName(e.target.value)}
          onPressEnter={handleCreate}
          style={{ maxWidth: 300 }}
        />
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate} style={{ background: 'var(--ink)' }}>
          Add
        </Button>
      </div>

      <Table
        dataSource={tags}
        loading={loading}
        rowKey="id"
        pagination={false}
        columns={[
          {
            title: 'Name',
            dataIndex: 'name',
            render: (name: string, record: Tag) =>
              editingId === record.id ? (
                <Input
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  size="small"
                  style={{ width: 200 }}
                />
              ) : name,
          },
          {
            title: 'Color',
            dataIndex: 'color',
            render: (color: string, record: Tag) =>
              editingId === record.id ? (
                <Input
                  value={editColor}
                  onChange={e => setEditColor(e.target.value)}
                  placeholder="#hex"
                  size="small"
                  style={{ width: 100 }}
                />
              ) : color ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 16, height: 16, borderRadius: 2, background: color }} />
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>{color}</span>
                </div>
              ) : '—',
          },
          {
            title: 'Actions',
            width: 120,
            render: (_: unknown, record: Tag) =>
              editingId === record.id ? (
                <Space>
                  <Button size="small" icon={<CheckOutlined />} onClick={() => handleUpdate(record.id)} />
                  <Button size="small" icon={<CloseOutlined />} onClick={() => setEditingId(null)} />
                </Space>
              ) : (
                <Space>
                  <Button size="small" icon={<EditOutlined />} onClick={() => {
                    setEditingId(record.id);
                    setEditName(record.name);
                    setEditColor(record.color || '');
                  }} />
                  <Popconfirm title="Delete?" onConfirm={() => handleDelete(record.id)}>
                    <Button size="small" danger icon={<DeleteOutlined />} />
                  </Popconfirm>
                </Space>
              ),
          },
        ]}
      />
    </div>
  );
}
