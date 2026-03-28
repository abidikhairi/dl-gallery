import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Form, Input, Button, Select, InputNumber, message, Space } from 'antd';
import { PlusOutlined, DeleteOutlined, HolderOutlined } from '@ant-design/icons';
import { adminApi } from '../../api/adminApi';
import type { Section } from '../../types';

const { TextArea } = Input;

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export default function AdminSummaryEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [sections, setSections] = useState<Section[]>([{ title: '', description: '', text: '' }]);
  const isEdit = !!id;

  useEffect(() => {
    if (isEdit) {
      adminApi.getSummary(Number(id)).then(res => {
        const data = res.data;
        form.setFieldsValue({
          title: data.title,
          shortTitle: data.shortTitle,
          slug: data.slug,
          authors: data.authors,
          venue: data.venue,
          year: data.year,
          topic: data.topic,
          tags: data.tags,
          tldr: data.tldr,
        });
        setSections(data.sections?.length ? data.sections : [{ title: '', description: '', text: '' }]);
      });
    }
  }, [id]);

  const onFinish = async (values: Record<string, unknown>) => {
    setLoading(true);
    try {
      const payload = { ...values, sections };
      if (isEdit) {
        await adminApi.updateSummary(Number(id), payload);
        message.success('Summary updated');
      } else {
        await adminApi.createSummary(payload);
        message.success('Summary created');
      }
      navigate('/admin/summaries');
    } catch {
      message.error('Failed to save summary');
    } finally {
      setLoading(false);
    }
  };

  const updateSection = (index: number, field: keyof Section, value: string) => {
    const updated = [...sections];
    updated[index] = { ...updated[index], [field]: value };
    setSections(updated);
  };

  const addSection = () => setSections([...sections, { title: '', description: '', text: '' }]);

  const removeSection = (index: number) => {
    if (sections.length > 1) setSections(sections.filter((_, i) => i !== index));
  };

  return (
    <div style={{ maxWidth: 800 }}>
      <h1 style={{ fontFamily: "'Lora', serif", fontSize: 24, marginBottom: 24 }}>
        {isEdit ? 'Edit Summary' : 'New Summary'}
      </h1>

      <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Form.Item name="title" label="Title" rules={[{ required: true }]}>
            <Input onChange={e => {
              if (!isEdit) form.setFieldValue('slug', slugify(e.target.value));
            }} />
          </Form.Item>
          <Form.Item name="shortTitle" label="Short Title">
            <Input placeholder="e.g. VQ-VAE" />
          </Form.Item>
        </div>

        <Form.Item name="slug" label="Slug" rules={[{ required: true }]}>
          <Input />
        </Form.Item>

        <Form.Item name="authors" label="Authors" rules={[{ required: true }]}>
          <Input placeholder="van den Oord, Vinyals, Kavukcuoglu" />
        </Form.Item>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
          <Form.Item name="venue" label="Venue">
            <Input placeholder="NeurIPS" />
          </Form.Item>
          <Form.Item name="year" label="Year">
            <InputNumber style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="topic" label="Topic">
            <Input placeholder="representation-learning" />
          </Form.Item>
        </div>

        <Form.Item name="tags" label="Tags">
          <Select mode="tags" placeholder="Add tags" />
        </Form.Item>

        <Form.Item name="tldr" label="TL;DR">
          <TextArea rows={3} />
        </Form.Item>

        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontFamily: "'Lora', serif", fontSize: 18 }}>Sections</h3>
            <Button onClick={addSection} icon={<PlusOutlined />}>Add Section</Button>
          </div>

          {sections.map((section, index) => (
            <div key={index} style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 2,
              padding: 20,
              marginBottom: 12,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <Space>
                  <HolderOutlined style={{ color: 'var(--muted)', cursor: 'grab' }} />
                  <span style={{
                    fontSize: 11,
                    textTransform: 'uppercase',
                    letterSpacing: '0.12em',
                    fontWeight: 700,
                    color: 'var(--muted)',
                  }}>
                    Section {String(index + 1).padStart(2, '0')}
                  </span>
                </Space>
                <Button
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => removeSection(index)}
                  disabled={sections.length <= 1}
                />
              </div>
              <Input
                placeholder="Section title"
                value={section.title}
                onChange={e => updateSection(index, 'title', e.target.value)}
                style={{ marginBottom: 8 }}
              />
              <Input
                placeholder="Short description"
                value={section.description}
                onChange={e => updateSection(index, 'description', e.target.value)}
                style={{ marginBottom: 8 }}
              />
              <TextArea
                placeholder="Section text (read aloud)"
                value={section.text}
                onChange={e => updateSection(index, 'text', e.target.value)}
                rows={6}
              />
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <Button type="primary" htmlType="submit" loading={loading} style={{ background: 'var(--ink)' }}>
            {isEdit ? 'Update' : 'Create'} Summary
          </Button>
          <Button onClick={() => navigate('/admin/summaries')}>Cancel</Button>
        </div>
      </Form>
    </div>
  );
}
