// src/context/AppDataContext.js
import React, { createContext, useContext, useEffect, useState } from 'react';
import { getConversations, getAgents, getKnowledgeBases } from '../api';
import { useWebSocket } from './WebSocketContext';

const AppDataContext = createContext(null);
export const useAppData = () => useContext(AppDataContext);

export const AppDataProvider = ({ children }) => {
  const [conversations, setConversations] = useState([]);
  const [agents, setAgents] = useState([]);
  const [knowledgeBases, setKnowledgeBases] = useState([]);
  const [loading, setLoading] = useState({
    conversations: true,
    agents: true,
    knowledgeBases: true,
  });
  const [error, setError] = useState({
    conversations: null,
    agents: null,
    knowledgeBases: null,
  });

  const { lastMessage } = useWebSocket();

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      try {
        const conversationsData = await getConversations();
        setConversations(conversationsData.data || []);
        setLoading((prev) => ({ ...prev, conversations: false }));
      } catch (err) {
        console.error('Error loading conversations:', err);
        setError((prev) => ({ ...prev, conversations: err.message }));
        setLoading((prev) => ({ ...prev, conversations: false }));
      }

      try {
        const agentsData = await getAgents();
        setAgents(agentsData || []);
        setLoading((prev) => ({ ...prev, agents: false }));
      } catch (err) {
        console.error('Error loading agents:', err);
        setError((prev) => ({ ...prev, agents: err.message }));
        setLoading((prev) => ({ ...prev, agents: false }));
      }

      try {
        const knowledgeBasesData = await getKnowledgeBases();
        setKnowledgeBases(knowledgeBasesData || []);
        setLoading((prev) => ({ ...prev, knowledgeBases: false }));
      } catch (err) {
        console.error('Error loading knowledge bases:', err);
        setError((prev) => ({ ...prev, knowledgeBases: err.message }));
        setLoading((prev) => ({ ...prev, knowledgeBases: false }));
      }
    };

    loadData();
  }, []);

  // Handle WebSocket updates
  useEffect(() => {
    if (!lastMessage) return;

    try {
      switch (lastMessage.type) {
        case 'conversations_update':
          setConversations(lastMessage.data);
          break;

        case 'new_conversation':
          setConversations((prev) => [...prev, lastMessage.data]);
          break;

        case 'message_update':
          setConversations((prev) =>
            prev.map((conv) =>
              conv.id === lastMessage.conversationId
                ? {
                    ...conv,
                    hasNewMessage: true,
                    lastMessage: lastMessage.message,
                  }
                : conv
            )
          );
          break;

        case 'metrics_update':
          setConversations((prev) =>
            prev.map((conv) =>
              conv.id === lastMessage.conversationId
                ? {
                    ...conv,
                    metrics: {
                      ...conv.metrics,
                      ...lastMessage.metrics,
                    },
                  }
                : conv
            )
          );
          break;

        case 'agent_update':
          setAgents((prev) =>
            prev.map((agent) =>
              agent.id === lastMessage.agentId
                ? { ...agent, ...lastMessage.data }
                : agent
            )
          );
          break;

        default:
          break;
      }
    } catch (err) {
      console.error('Error processing WebSocket message:', err);
    }
  }, [lastMessage]);

  const updateConversation = (id, data) => {
    setConversations((prev) =>
      prev.map((conv) => (conv.id === id || conv._id === id ? { ...conv, ...data } : conv))
    );
  };

  const updateAgent = (id, data) => {
    setAgents((prev) =>
      prev.map((agent) => (agent.id === id ? { ...agent, ...data } : agent))
    );
  };

  const interveneInConversation = async (conversationId) => {
    try {
      const { interveneInConversation: apiIntervene } = await import('../api');
      await apiIntervene(conversationId, 'supervisor-001', 'Human taking over');
      
      // Update local state immediately for better UX
      setConversations(prev => prev.map(c => 
        c.id === conversationId ? { ...c, status: 'escalated', humanIntervention: { occurred: true } } : c
      ));
      
      console.log(`Intervened in conversation ${conversationId}`);
    } catch (err) {
      console.error('Failed to intervene:', err);
      throw err; // Re-throw to be caught by the UI component
    }
  };

  return (
    <AppDataContext.Provider
      value={{
        conversations,
        agents,
        knowledgeBases,
        loading,
        error,
        updateConversation,
        updateAgent,
        interveneInConversation,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
};
