import React from 'react'
import { AUTHORIZED_PROJECTS } from '../utils/authorization'

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    width: '100%',
    padding: '32px',
    textAlign: 'center',
    fontFamily: "'Century Gothic', 'AppleGothic', 'URW Gothic', sans-serif",
  },
  title: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#1a1a1a',
    letterSpacing: '0.5px',
    marginBottom: '16px',
    textTransform: 'uppercase',
  },
  message: {
    fontSize: '14px',
    fontWeight: 400,
    color: '#4a4a4a',
    lineHeight: 1.6,
    maxWidth: '480px',
  },
  project: {
    fontWeight: 600,
    color: '#1a1a1a',
  },
  allowed: {
    fontSize: '12px',
    fontWeight: 400,
    color: '#888',
    marginTop: '20px',
    letterSpacing: '0.3px',
  },
}

export const UnauthorizedMessage = ({ projectName }) => {
  const allowedList = AUTHORIZED_PROJECTS.filter((p) => p !== '*').join(', ')

  return (
    <div style={styles.container}>
      <div style={styles.title}>Unauthorized Project Context</div>
      <div style={styles.message}>
        This visualization is not registered for use with
        {projectName
          ? <> the <span style={styles.project}>{projectName}</span> project.</>
          : <> the current project.</>
        }
      </div>
      {allowedList && (
        <div style={styles.allowed}>
          Authorized projects: {allowedList}
        </div>
      )}
    </div>
  )
}
