import { Button, Result } from 'antd'
import Link from 'next/link'

export default function NotFound() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <Result
        status="404"
        title="页面不存在"
        subTitle="请检查地址是否正确"
        extra={<Link href="/projects"><Button type="primary">返回项目列表</Button></Link>}
      />
    </div>
  )
}
