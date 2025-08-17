import { useEffect, useRef } from 'react';
import { useAppStore } from '@/stores/app-store';
import { WsMessage } from '@/types';

export function useWebSocket() {
  const { 
    settings, 
    setConnected, 
    setConnecting,
    updateRun,
    addRun,
    updateStep,
    addStep,
    addLog,
    addApproval
  } = useAppStore();
  
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);

  const connect = () => {
    if (!settings.wsUrl || !settings.bearerToken) {
      return;
    }

    setConnecting(true);
    
    try {
      const ws = new WebSocket(`${settings.wsUrl}?token=${settings.bearerToken}`);
      
      ws.onopen = () => {
        console.log('WebSocket connected');
        setConnected(true);
        setConnecting(false);
        reconnectAttemptsRef.current = 0;
      };

      ws.onclose = () => {
        console.log('WebSocket disconnected');
        setConnected(false);
        setConnecting(false);
        
        // Exponential backoff reconnection
        const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000);
        reconnectAttemptsRef.current++;
        
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, delay);
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setConnected(false);
        setConnecting(false);
      };

      ws.onmessage = (event) => {
        try {
          const message: WsMessage = JSON.parse(event.data);
          handleWebSocketMessage(message);
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

      wsRef.current = ws;
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      setConnected(false);
      setConnecting(false);
    }
  };

  const handleWebSocketMessage = (message: WsMessage) => {
    switch (message.type) {
      case 'run_started':
        addRun(message.data);
        break;
        
      case 'run_updated':
        updateRun(message.data);
        break;
        
      case 'run_finished':
        updateRun(message.data);
        break;
        
      case 'step_planned':
      case 'step_started':
      case 'step_finished':
        if (message.data.id) {
          updateStep(message.data);
        } else {
          addStep(message.data);
        }
        break;
        
      case 'step_output':
        addLog({
          id: `${Date.now()}-${Math.random()}`,
          runId: message.data.runId,
          stepId: message.data.stepId,
          level: 'info',
          text: message.data.output,
          at: new Date().toISOString(),
        });
        break;
        
      case 'step_request_approval':
        addApproval({
          id: message.data.id || `${Date.now()}-${Math.random()}`,
          runId: message.data.runId,
          stepId: message.data.stepId,
          runName: message.data.runName || 'Unknown Run',
          stepTitle: message.data.stepTitle || 'Step Approval',
          requestedAt: new Date().toISOString(),
          meta: message.data.meta,
        });
        break;
        
      case 'run_stopping':
        updateRun({ ...message.data, status: 'stopping' });
        break;
        
      default:
        console.log('Unknown WebSocket message type:', message.type);
    }
  };

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [settings.wsUrl, settings.bearerToken]);

  return {
    connected: wsRef.current?.readyState === WebSocket.OPEN,
    disconnect: () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    },
    reconnect: connect,
  };
}
