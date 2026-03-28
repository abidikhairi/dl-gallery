import type { ThemeConfig } from 'antd';

export const theme: ThemeConfig = {
  token: {
    colorPrimary: '#1A1A1A',
    colorSuccess: '#2B751D',
    colorWarning: '#D97A07',
    colorError: '#A71E27',
    colorInfo: '#8B2E2E',
    borderRadius: 2,
    fontFamily: "'Lora', 'Inter', -apple-system, serif",
    fontSize: 14,
    colorBgContainer: '#FFFFFF',
    colorBgLayout: '#FAF8F4',
    controlHeight: 40,
    colorBorder: '#D9D3C7',
    colorText: '#1A1A1A',
    colorTextSecondary: '#555555',
    colorTextTertiary: '#999999',
  },
  components: {
    Button: { primaryColor: '#FAF8F4', defaultBorderColor: '#D9D3C7' },
    Card: { borderRadiusLG: 2 },
    Input: { activeBorderColor: '#8B2E2E', hoverBorderColor: '#999999' },
    Tag: { defaultBg: '#EDE9E1', defaultColor: '#666666' },
    Table: { headerBg: '#F3F0EA', borderColor: '#D9D3C7' },
  },
};
