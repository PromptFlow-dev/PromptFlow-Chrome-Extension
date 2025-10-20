import React, { useState, useEffect, useRef } from 'react'
import {
  Sparkles,
  Rocket,
  X,
  ChevronRight,
  Wand2,
  Loader2,
  CheckCircle,
  XCircle,
  GripVertical,
  Circle,
} from 'lucide-react'

import { workflowAPI, chatAPI, credentialsAPI } from '../api'

const STORAGE_CHAT_ID_KEY = '__promptflow_chat_id'

// Inline styles to ensure they work in shadow DOM
const styles = {
  container: {
    position: 'fixed',
    top: '1rem',
    left: '1rem',
    background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(248,250,252,0.95) 100%)',
    backdropFilter: 'blur(24px)',
    border: '1px solid rgba(255,255,255,0.2)',
    borderRadius: '1rem',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    zIndex: 99999,
    transition: 'all 0.3s ease',
    maxWidth: '480px',
    width: '480px',
  },
  containerCollapsed: {
    maxWidth: '180px',
  },
  header: {
    cursor: 'grab',
    background: 'linear-gradient(to right, rgb(59, 130, 246), rgb(147, 51, 234))',
    padding: '0.75rem 1.25rem',
    borderTopLeftRadius: '1rem',
    borderTopRightRadius: '1rem',
    fontSize: '0.875rem',
    fontWeight: 'bold',
    color: 'white',
    userSelect: 'none',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  content: {
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  inputContainer: {
    position: 'relative',
  },
  input: {
    width: '100%',
    padding: '1rem 3rem 1rem 1rem',
    border: '2px solid rgb(229, 231, 235)',
    borderRadius: '0.75rem',
    fontSize: '0.875rem',
    background: 'rgba(249, 250, 251, 0.5)',
    outline: 'none',
    transition: 'all 0.2s',
    boxSizing: 'border-box',
  },
  inputFocus: {
    border: '2px solid rgb(96, 165, 250)',
    boxShadow: '0 0 0 4px rgba(96, 165, 250, 0.1)',
  },
  button: {
    flex: 1,
    padding: '0.75rem 1.5rem',
    fontSize: '0.875rem',
    fontWeight: '600',
    borderRadius: '0.75rem',
    color: 'white',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    border: 'none',
    cursor: 'pointer',
    background: 'linear-gradient(to right, rgb(59, 130, 246), rgb(147, 51, 234))',
  },
  buttonDisabled: {
    background: 'rgb(209, 213, 219)',
    cursor: 'not-allowed',
    opacity: 0.5,
  },
  toast: {
    position: 'fixed',
    top: '6rem',
    left: '50%',
    transform: 'translateX(-50%)',
    background: 'rgb(17, 24, 39)',
    color: 'white',
    fontSize: '0.875rem',
    padding: '0.75rem 1.5rem',
    borderRadius: '1rem',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    zIndex: 99999,
  },
}

const ContentPage = () => {
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState('')
  const [chatId, setChatId] = useState(() => localStorage.getItem(STORAGE_CHAT_ID_KEY) || null)
  const [collapsed, setCollapsed] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [isInitialized, setIsInitialized] = useState(false)
  const [inputFocused, setInputFocused] = useState(false)
  const boxRef = useRef(null)
  const dragHandleRef = useRef(null)
  const toastTimeoutRef = useRef(null)
  const pos = useRef({ x: 0, y: 0, offsetX: 0, offsetY: 0, dragging: false })

  // Initialize chat
  useEffect(() => {
    const initializeChat = async () => {
      if (!isInitialized) {
        if (!chatId) {
          try {
            const newChat = await chatAPI.create("n8n Workflow Chat")
            const newChatId = String(newChat.id)
            setChatId(newChatId)
            localStorage.setItem(STORAGE_CHAT_ID_KEY, newChatId)
          } catch (error) {
            console.warn('Failed to create chat:', error)
          }
        }
        setIsInitialized(true)
      }
    }
    initializeChat()
  }, [isInitialized, chatId])

  // Drag handling
  useEffect(() => {
    const box = boxRef.current
    const handle = dragHandleRef.current
    if (!box || !handle) return

    const onMouseDown = (e) => {
      pos.current.dragging = true
      pos.current.offsetX = e.clientX - pos.current.x
      pos.current.offsetY = e.clientY - pos.current.y
      box.style.transition = 'none'
      document.body.style.userSelect = 'none'
      document.body.style.cursor = 'grabbing'
      document.addEventListener('mousemove', onMouseMove)
      document.addEventListener('mouseup', onMouseUp)
      e.preventDefault()
    }

    const onMouseMove = (e) => {
      if (!pos.current.dragging) return
      requestAnimationFrame(() => {
        pos.current.x = e.clientX - pos.current.offsetX
        pos.current.y = e.clientY - pos.current.offsetY
        const rect = boxRef.current.getBoundingClientRect()
        pos.current.x = Math.max(0, Math.min(pos.current.x, window.innerWidth - rect.width))
        pos.current.y = Math.max(0, Math.min(pos.current.y, window.innerHeight - rect.height))
        boxRef.current.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px)`
      })
    }

    const onMouseUp = () => {
      pos.current.dragging = false
      box.style.transition = 'all 0.3s ease'
      document.body.style.userSelect = ''
      document.body.style.cursor = ''
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
    }

    handle.addEventListener('mousedown', onMouseDown)
    handle.style.cursor = 'grab'
    return () => {
      handle.removeEventListener('mousedown', onMouseDown)
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
    }
  }, [])

  // Cleanup toast
  useEffect(() => () => toastTimeoutRef.current && clearTimeout(toastTimeoutRef.current), [])

  // Prefill prompt from n8n selection
  useEffect(() => {
    const nuxt = window.$nuxt
    const store = nuxt?.$store
    if (!store) return
    const selectedNode = store.state.workflow?.nodes?.find((node) =>
      store.state.workflow.selection?.nodes?.includes(node.name)
    )
    if (selectedNode) setPrompt(`Create workflow based on node: ${selectedNode.name}`)
  }, [])

  const showToast = (message, duration = 8000) => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current)
    if (collapsed && (message.includes('✅') || message.includes('❌'))) setCollapsed(false)
    setToast(message)
    toastTimeoutRef.current = setTimeout(() => {
      setToast('')
      toastTimeoutRef.current = null
    }, duration)
  }

  // Check if n8n credentials are configured
  const checkN8nCredentials = async () => {
    try {
      const credentials = await credentialsAPI.list()
      const credentialsArray = Array.isArray(credentials) ? credentials : credentials.results || []
      return credentialsArray.length > 0
    } catch (error) {
      console.warn('Failed to check n8n credentials:', error)
      return false
    }
  }

  // Check if current URL matches n8n URL and is on a workflow page
  const checkIfShouldUpdateWorkflow = async () => {
    try {
      const credentials = await credentialsAPI.list()
      const credentialsArray = Array.isArray(credentials) ? credentials : credentials.results || []
      
      if (credentialsArray.length === 0) return false
      
      const currentOrigin = window.location.origin
      const currentPath = window.location.pathname
      
      const matchingCredential = credentialsArray.find(cred => {
        try {
          const n8nUrl = new URL(cred.n8n_url)
          return currentOrigin === n8nUrl.origin
        } catch (error) {
          return false
        }
      })
      
      if (!matchingCredential) return false
      
      const workflowPathRegex = /^\/workflows?\/([a-zA-Z0-9-_]+)$/
      return workflowPathRegex.test(currentPath)
    } catch (error) {
      return false
    }
  }

  // Copy workflow to clipboard
  const copyToClipboard = async (workflowJson) => {
    const text = JSON.stringify(workflowJson, null, 2)

    // Try execCommand first (more reliable in Shadow DOM/content scripts)
    try {
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;padding:0;border:none;opacity:0;'
      document.body.appendChild(textarea)
      textarea.focus()
      textarea.select()
      const successful = document.execCommand('copy')
      document.body.removeChild(textarea)
      
      if (successful) {
        showToast('📋 Workflow copied to clipboard!')
        return true
      }
    } catch (err) {
      console.warn('execCommand copy failed:', err)
    }

    // Fallback to modern Clipboard API
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text)
        showToast('📋 Workflow copied to clipboard!')
        return true
      }
    } catch (err) {
      console.warn('navigator.clipboard failed:', err)
    }

    showToast('❌ Failed to copy to clipboard')
    return false
  }

  const injectWorkflow = async (workflowJson) => {
    if (!workflowJson || typeof workflowJson !== 'object') {
      showToast('❌ Invalid workflow data')
      return
    }

    const hasCredentials = await checkN8nCredentials()
    
    if (!hasCredentials) {
      await copyToClipboard(workflowJson)
    } else {
      const shouldUpdateWorkflow = await checkIfShouldUpdateWorkflow()
      
      if (shouldUpdateWorkflow) {
        window.postMessage({ 
          type: 'PROMPTFLOW_UPDATE_WORKFLOW', 
          workflow: workflowJson 
        }, '*')
        showToast('🔄 Updating workflow...')
      } else {
        window.postMessage({ 
          type: 'PROMPTFLOW_INJECT_WORKFLOW', 
          workflow: workflowJson 
        }, '*')
        showToast('⚡ Sending workflow to n8n...')
      }
    }
  }

  const handleSubmit = async () => {
    if (!prompt.trim()) return
    setLoading(true)
    try {
      const shouldUpdate = await checkIfShouldUpdateWorkflow()
      let result
      
      if (shouldUpdate) {
        const workflowPathRegex = /^\/workflows?\/([a-zA-Z0-9-_]+)$/
        const match = window.location.pathname.match(workflowPathRegex)
        const workflowId = match ? match[1] : null
        
        if (workflowId) {
          result = await workflowAPI.update(workflowId, prompt)
        } else {
          result = await workflowAPI.create(prompt, chatId)
        }
      } else {
        result = await workflowAPI.create(prompt, chatId)
      }
      
      if (!result?.workflow_json) throw new Error('Invalid workflow returned')
      await injectWorkflow(result.workflow_json)
      
      if (result.chat_id && result.chat_id !== chatId) {
        setChatId(String(result.chat_id))
        localStorage.setItem(STORAGE_CHAT_ID_KEY, String(result.chat_id))
      }
    } catch (err) {
      console.error('Workflow error:', err)
      showToast('❌ Failed to generate workflow')
    } finally {
      setLoading(false)
      setPrompt('')
    }
  }

  const containerStyle = {
    ...styles.container,
    ...(collapsed ? styles.containerCollapsed : {}),
  }

  const buttonStyle = {
    ...styles.button,
    ...(loading || !prompt.trim() ? styles.buttonDisabled : {}),
  }

  const inputStyle = {
    ...styles.input,
    ...(inputFocused ? styles.inputFocus : {}),
  }

  return (
    <>
      <div
        ref={boxRef}
        style={containerStyle}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div ref={dragHandleRef} style={styles.header}>
          <GripVertical size={16} style={{ opacity: 0.7 }} />
          <Sparkles size={16} style={{ opacity: 0.9 }} />
          <span style={{ fontWeight: 600, letterSpacing: '0.025em' }}>PromptFlow AI Assistant</span>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.25rem' }}>
            <Circle size={8} style={{ opacity: 0.6, fill: 'currentColor' }} />
            <Circle size={8} style={{ opacity: 0.6, fill: 'currentColor' }} />
            <Circle size={8} styl delete={{ opacity: 0.6, fill: 'currentColor' }} />
          </div>
        </div>

        {!collapsed && (
          <div style={styles.content}>
            <div style={styles.inputContainer}>
              <input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onFocus={() => setInputFocused(true)}
                onBlur={() => setInputFocused(false)}
                style={inputStyle}
                placeholder="Describe your workflow idea..."
                onKeyDown={(e) => e.key === 'Enter' && !loading && prompt.trim() && handleSubmit()}
              />
              <div style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'rgb(156, 163, 175)' }}>
                {prompt.trim() ? <Sparkles size={20} /> : <Wand2 size={20} />}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <button
                onClick={handleSubmit}
                disabled={loading || !prompt.trim()}
                style={buttonStyle}
              >
                {loading ? (
                  <>
                    <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                    Creating...
                  </>
                ) : (
                  <>
                    <Rocket size={16} />
                    Create Workflow
                  </>
                )}
              </button>

              <button 
                onClick={() => setCollapsed(true)}
                style={{
                  padding: '0.75rem',
                  color: 'rgb(156, 163, 175)',
                  background: 'transparent',
                  border: 'none',
                  borderRadius: '0.75rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                <X size={20} />
              </button>
            </div>

            {chatId && (
              <div style={{ fontSize: '0.75rem', color: 'rgb(107, 114, 128)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                <CheckCircle size={12} style={{ color: 'rgb(74, 222, 128)' }} />
                Connected to chat session
              </div>
            )}
          </div>
        )}

        {collapsed && (
          <div style={{ padding: '0.75rem', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <button
              onClick={() => setCollapsed(false)}
              style={{
                padding: '0.5rem',
                color: 'rgb(37, 99, 235)',
                background: 'transparent',
                border: 'none',
                borderRadius: '0.75rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              <ChevronRight size={20} />
              <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Expand</span>
            </button>
          </div>
        )}
      </div>

      {toast && (
        <div style={styles.toast}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {toast.includes('❌') ? <XCircle size={16} style={{ color: 'rgb(248, 113, 113)' }} /> : <CheckCircle size={16} style={{ color: 'rgb(74, 222, 128)' }} />}
            {toast.replace('❌ ', '').replace('✅ ', '')}
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  )
}

export default ContentPage
