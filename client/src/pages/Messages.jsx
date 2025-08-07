import React, { useState, useEffect, useRef } from 'react';
import { Container, Row, Col, Card, Form, Button, ListGroup, InputGroup, Badge, Alert } from 'react-bootstrap';
import { useApp } from '../context/AppContext';
import { chatAPI } from '../utils/api';

const Messages = () => {
    const { user, isAuthenticated, chats, addMessage } = useApp();
  const [selectedChat, setSelectedChat] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isAuthenticated) {
      fetchChats();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    scrollToBottom();
  }, [selectedChat?.messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchChats = async () => {
    try {
      await chatAPI.getChats();
      // Update chats in context
      setError(null);
    } catch (err) {
      setError('Failed to load chats');
      console.error('Error fetching chats:', err);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || !selectedChat) return;

    try {
      const newMessage = {
        content: message,
        sender: user._id,
        timestamp: new Date()
      };

      await chatAPI.sendMessage(selectedChat._id, message);
      addMessage(selectedChat._id, newMessage);
      setMessage('');
    } catch (err) {
      console.error('Error sending message:', err);
      setError('Failed to send message');
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  const getOtherParticipant = (chat) => {
    return chat.participants?.find(p => p._id !== user._id);
  };

  if (!isAuthenticated) {
    return (
      <Container className="mt-4">
        <Alert variant="warning">
          Please log in to access your messages.
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="mt-4">
      <Row className="h-100">
        {/* Chat List */}
        <Col lg={4} className="border-end">
          <Card className="h-100">
            <Card.Header>
              <h5>Messages</h5>
            </Card.Header>
            <Card.Body className="p-0">
              {error && <Alert variant="danger" className="m-3">{error}</Alert>}
              
              {chats && chats.length > 0 ? (
                <ListGroup variant="flush">
                  {chats.map(chat => {
                    const otherParticipant = getOtherParticipant(chat);
                    const lastMessage = chat.messages?.[chat.messages.length - 1];
                    
                    return (
                      <ListGroup.Item
                        key={chat._id}
                        action
                        active={selectedChat?._id === chat._id}
                        onClick={() => setSelectedChat(chat)}
                        className="d-flex justify-content-between align-items-start"
                      >
                        <div className="ms-2 me-auto">
                          <div className="fw-bold">
                            {otherParticipant?.name || 'Unknown User'}
                          </div>
                          <p className="mb-1 text-muted small">
                            {lastMessage?.content?.substring(0, 50) || 'No messages yet'}
                            {lastMessage?.content?.length > 50 && '...'}
                          </p>
                          <small className="text-muted">
                            {lastMessage && formatTime(lastMessage.timestamp)}
                          </small>
                        </div>
                        {chat.unreadCount > 0 && (
                          <Badge bg="primary" pill>
                            {chat.unreadCount}
                          </Badge>
                        )}
                      </ListGroup.Item>
                    );
                  })}
                </ListGroup>
              ) : (
                <div className="p-3 text-center text-muted">
                  <p>No conversations yet</p>
                  <small>Start a conversation by contacting a freelancer or client</small>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Chat Messages */}
        <Col lg={8}>
          {selectedChat ? (
            <Card className="h-100 d-flex flex-column">
              <Card.Header>
                <div className="d-flex align-items-center">
                  <h6 className="mb-0">
                    {getOtherParticipant(selectedChat)?.name || 'Unknown User'}
                  </h6>
                  <Badge bg="success" className="ms-2">Online</Badge>
                </div>
              </Card.Header>
              
              <Card.Body className="flex-grow-1 overflow-auto" style={{ maxHeight: '60vh' }}>
                {selectedChat.messages && selectedChat.messages.length > 0 ? (
                  selectedChat.messages.map((msg, index) => {
                    const isOwn = msg.sender === user._id;
                    const showDate = index === 0 || 
                      formatDate(msg.timestamp) !== formatDate(selectedChat.messages[index - 1].timestamp);
                    
                    return (
                      <div key={index}>
                        {showDate && (
                          <div className="text-center my-3">
                            <small className="text-muted bg-light px-2 py-1 rounded">
                              {formatDate(msg.timestamp)}
                            </small>
                          </div>
                        )}
                        <div className={`d-flex mb-3 ${isOwn ? 'justify-content-end' : 'justify-content-start'}`}>
                          <div
                            className={`p-3 rounded max-width-75 ${
                              isOwn 
                                ? 'bg-primary text-white' 
                                : 'bg-light'
                            }`}
                            style={{ maxWidth: '75%' }}
                          >
                            <p className="mb-1">{msg.content}</p>
                            <small className={isOwn ? 'text-light' : 'text-muted'}>
                              {formatTime(msg.timestamp)}
                            </small>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center text-muted">
                    <p>No messages in this conversation</p>
                    <small>Send a message to get started!</small>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </Card.Body>

              <Card.Footer>
                <Form onSubmit={handleSendMessage}>
                  <InputGroup>
                    <Form.Control
                      type="text"
                      placeholder="Type your message..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                    <Button type="submit" variant="primary" disabled={!message.trim()}>
                      <i className="fas fa-paper-plane"></i>
                    </Button>
                  </InputGroup>
                </Form>
              </Card.Footer>
            </Card>
          ) : (
            <Card className="h-100 d-flex align-items-center justify-content-center">
              <Card.Body className="text-center text-muted">
                <i className="fas fa-comments fa-3x mb-3"></i>
                <h5>Select a conversation</h5>
                <p>Choose a conversation from the list to start messaging</p>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default Messages;
