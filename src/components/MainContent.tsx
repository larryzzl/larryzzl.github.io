import React from 'react'
import { Row, Col } from 'antd'
import ConfigPanel from './ConfigPanel'
import ResultPanel from './ResultPanel'

const MainContent: React.FC = () => {
  return (
    <Row gutter={[24, 24]} className="mt-6">
      <Col xs={24} lg={8}>
        <ConfigPanel />
      </Col>
      <Col xs={24} lg={16}>
        <ResultPanel />
      </Col>
    </Row>
  )
}

export default MainContent