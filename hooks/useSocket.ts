'use client'

import { useEffect, useRef, useCallback } from 'react'
import { io, Socket } from 'socket.io-client'

let socket: Socket | null = null

function getSocket() {
  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001', {
      autoConnect: true,
      reconnection: true,
    })
  }
  return socket
}

interface UseSocketOptions {
  noteId: string
  userId: string
  userName: string
  onRemoteUpdate?: (payload: any) => void
  onTitleUpdate?: (payload: any) => void
  onPresence?: (payload: { users: any[] }) => void
}

export function useSocket({
  noteId,
  userId,
  userName,
  onRemoteUpdate,
  onTitleUpdate,
  onPresence,
}: UseSocketOptions) {
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    const s = getSocket()
    socketRef.current = s

    s.emit('note:join', { noteId, userId, userName })

    if (onRemoteUpdate) s.on('note:update', onRemoteUpdate)
    if (onTitleUpdate) s.on('note:title', onTitleUpdate)
    if (onPresence) s.on('note:presence', onPresence)

    return () => {
      s.emit('note:leave', { noteId })
      if (onRemoteUpdate) s.off('note:update', onRemoteUpdate)
      if (onTitleUpdate) s.off('note:title', onTitleUpdate)
      if (onPresence) s.off('note:presence', onPresence)
    }
  }, [noteId])

  const emitUpdate = useCallback((content: any, contentText: string) => {
    socketRef.current?.emit('note:update', { noteId, userId, content, contentText })
  }, [noteId, userId])

  const emitTitle = useCallback((title: string) => {
    socketRef.current?.emit('note:title', { noteId, userId, title })
  }, [noteId, userId])

  return { emitUpdate, emitTitle }
}
