import { createRoot } from 'react-dom/client'
import Activity from 'virtual:tool'

import { ToolPage } from './app/ToolPage'

import './styles/main.css'
import './styles/fonts.css'

createRoot(document.querySelector('#root') ?? document.body).render(
  <ToolPage tool={__TOOL__} Activity={Activity} offline />,
)
