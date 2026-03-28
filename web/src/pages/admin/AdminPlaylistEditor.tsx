import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Form, Input, Button, Select, Tag, message } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { adminApi } from '../../api/adminApi';
import type { Summary, Tag as TagType, Page as PageType } from '../../types';

const { TextArea } = Input;

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export default function AdminPlaylistEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [tags, setTags] = useState<TagType[]>([]);
  const [allSummaries, setAllSummaries] = useState<Summary[]>([]);
  const [selectedSummaryIds, setSelectedSummaryIds] = useState<number[]>([]);
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('DRAFT');
  const isEdit = !!id;

  useEffect(() => {
    adminApi.getTags().then(res => setTags(res.data));
    adminApi.getSummaries({ size: 100 }).then(res => setAllSummaries((res.data as PageType<Summary>).content));

    if (isEdit) {
      adminApi.getPlaylist(Number(id)).then(res => {
        const data = res.data;
        form.setFieldsValue({
          title: data.title,
          slug: data.slug,
          description: data.description,
          tagIds: data.tags?.map(t => t.id),
        });
        setStatus(data.status);
        setSelectedSummaryIds(
          data.summaries
            ?.sort((a, b) => a.sortOrder - b.sortOrder)
            .map(ps => ps.summary.id) || []
        );
      });
    }
  }, [id]);

  const onFinish = async (values: Record<string, unknown>) => {
    setLoading(true);
    try {
      const payload = { ...values, status, summaryIds: selectedSummaryIds };
      if (isEdit) {
        await adminApi.updatePlaylist(Number(id), payload);
        message.success('Playlist updated');
      } else {
        await adminApi.createPlaylist(payload);
        message.success('Playlist created');
      }
      navigate('/admin/playlists');
    } catch {
      message.error('Failed to save playlist');
    } finally {
      setLoading(false);
    }
  };

  const togglePublish = async () => {
    if (!isEdit) return;
    try {
      if (status === 'PUBLISHED') {
        await adminApi.unpublishPlaylist(Number(id));
        setStatus('DRAFT');
        message.success('Playlist unpublished');
      } else {
        await adminApi.publishPlaylist(Number(id));
        setStatus('PUBLISHED');
        message.success('Playlist published');
      }
    } catch {
      message.error('Failed to update status');
    }
  };

  const addSummary = (summaryId: number) => {
    if (!selectedSummaryIds.includes(summaryId)) {
      setSelectedSummaryIds([...selectedSummaryIds, summaryId]);
    }
  };

  const removeSummary = (summaryId: number) => {
    setSelectedSummaryIds(selectedSummaryIds.filter(id => id !== summaryId));
  };

  return (
    <div style={{ maxWidth: 800 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'Lora', serif", fontSize: 24 }}>
          {isEdit ? 'Edit Playlist' : 'New Playlist'}
        </h1>
        {isEdit && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Tag color={status === 'PUBLISHED' ? 'success' : 'warning'}>{status}</Tag>
            <Button onClick={togglePublish}>
              {status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
            </Button>
          </div>
        )}
      </div>

      <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
        <Form.Item name="title" label="Title" rules={[{ required: true }]}>
          <Input onChange={e => {
            if (!isEdit) form.setFieldValue('slug', slugify(e.target.value));
          }} />
        </Form.Item>

        <Form.Item name="slug" label="Slug" rules={[{ required: true }]}>
          <Input />
        </Form.Item>

        <Form.Item name="description" label="Description">
          <TextArea rows={3} />
        </Form.Item>

        <Form.Item name="tagIds" label="Tags">
          <Select mode="multiple" placeholder="Select tags" options={tags.map(t => ({ label: t.name, value: t.id }))} />
        </Form.Item>

        <div style={{ marginBottom: 24 }}>
          <h3 style={{ fontFamily: "'Lora', serif", fontSize: 18, marginBottom: 12 }}>Summaries</h3>

          <Select
            placeholder="Add a summary..."
            style={{ width: '100%', marginBottom: 12 }}
            showSearch
            filterOption={(input, option) =>
              (option?.label as string)?.toLowerCase().includes(input.toLowerCase())
            }
            options={allSummaries
              .filter(s => !selectedSummaryIds.includes(s.id))
              .map(s => ({ label: `${s.shortTitle || s.title} — ${s.authors}`, value: s.id }))}
            onSelect={(value) => { if (value != null) addSummary(value); }}
            value={undefined}
          />

          {selectedSummaryIds.map((sid, index) => {
            const summary = allSummaries.find(s => s.id === sid);
            if (!summary) return null;
            return (
              <div key={sid} style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '8px 12px',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 2,
                marginBottom: 4,
              }}>
                <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600, minWidth: 24 }}>
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span style={{ flex: 1, fontSize: 14 }}>
                  {summary.shortTitle || summary.title}
                </span>
                <Button
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => removeSummary(sid)}
                />
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <Button type="primary" htmlType="submit" loading={loading} style={{ background: 'var(--ink)' }}>
            {isEdit ? 'Update' : 'Create'} Playlist
          </Button>
          <Button onClick={() => navigate('/admin/playlists')}>Cancel</Button>
        </div>
      </Form>
    </div>
  );
}
