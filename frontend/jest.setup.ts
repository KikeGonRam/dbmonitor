import '@testing-library/jest-dom'
import { TextDecoder, TextEncoder } from 'node:util'

// react-router 7 usa TextEncoder/TextDecoder, que jsdom no incluye.
Object.assign(globalThis, { TextEncoder, TextDecoder })
