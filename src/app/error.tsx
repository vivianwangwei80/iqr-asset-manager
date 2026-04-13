'use client'

import { Button, Result } from 'antd'

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <Result
        status="error"
        title="出错了"
        subTitle={error.message || '页面加载失败，请重试'}
        extra={<Button type="primary" onClick={reset}>重试</Button>}
      />
    </div>
  )
}
