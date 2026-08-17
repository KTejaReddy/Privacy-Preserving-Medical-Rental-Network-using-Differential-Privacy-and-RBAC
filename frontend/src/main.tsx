import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

import { ModuleRegistry } from './shared/ModuleRegistry'
import { HealthcareModule } from './modules/healthcare'
import { SecurityModule } from './modules/security'
import { PrivacyModule } from './modules/privacy'
import { OperationsModule } from './modules/operations'

ModuleRegistry.register(HealthcareModule)
ModuleRegistry.register(SecurityModule)
ModuleRegistry.register(PrivacyModule)
ModuleRegistry.register(OperationsModule)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)