import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { authAPI } from '../utils/api';

// Initial state
const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: true,
  error: null,
  projects: [],
  applications: [],
  chats: [],
  notifications: [],
  searchResults: [],
  filters: {
    category: '',
    budget: { min: 0, max: 10000 },
    skills: [],
    location: '',
    experience: ''
  }
};

// Action types
const ActionTypes = {
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGOUT: 'LOGOUT',
  UPDATE_USER: 'UPDATE_USER',
  SET_PROJECTS: 'SET_PROJECTS',
  ADD_PROJECT: 'ADD_PROJECT',
  UPDATE_PROJECT: 'UPDATE_PROJECT',
  DELETE_PROJECT: 'DELETE_PROJECT',
  SET_APPLICATIONS: 'SET_APPLICATIONS',
  ADD_APPLICATION: 'ADD_APPLICATION',
  UPDATE_APPLICATION: 'UPDATE_APPLICATION',
  SET_CHATS: 'SET_CHATS',
  ADD_CHAT: 'ADD_CHAT',
  UPDATE_CHAT: 'UPDATE_CHAT',
  ADD_MESSAGE: 'ADD_MESSAGE',
  SET_NOTIFICATIONS: 'SET_NOTIFICATIONS',
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  MARK_NOTIFICATION_READ: 'MARK_NOTIFICATION_READ',
  SET_SEARCH_RESULTS: 'SET_SEARCH_RESULTS',
  UPDATE_FILTERS: 'UPDATE_FILTERS',
  RESET_FILTERS: 'RESET_FILTERS'
};

// Reducer function
const appReducer = (state, action) => {
  switch (action.type) {
    case ActionTypes.SET_LOADING:
      return { ...state, loading: action.payload };
    
    case ActionTypes.SET_ERROR:
      return { ...state, error: action.payload, loading: false };
    
    case ActionTypes.CLEAR_ERROR:
      return { ...state, error: null };
    
    case ActionTypes.LOGIN_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        loading: false,
        error: null
      };
    
    case ActionTypes.LOGOUT:
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        projects: [],
        applications: [],
        chats: [],
        notifications: []
      };
    
    case ActionTypes.UPDATE_USER:
      return {
        ...state,
        user: { ...state.user, ...action.payload }
      };
    
    case ActionTypes.SET_PROJECTS:
      return { ...state, projects: action.payload };
    
    case ActionTypes.ADD_PROJECT:
      return {
        ...state,
        projects: [action.payload, ...state.projects]
      };
    
    case ActionTypes.UPDATE_PROJECT:
      return {
        ...state,
        projects: state.projects.map(project =>
          project._id === action.payload._id ? action.payload : project
        )
      };
    
    case ActionTypes.DELETE_PROJECT:
      return {
        ...state,
        projects: state.projects.filter(project => project._id !== action.payload)
      };
    
    case ActionTypes.SET_APPLICATIONS:
      return { ...state, applications: action.payload };
    
    case ActionTypes.ADD_APPLICATION:
      return {
        ...state,
        applications: [action.payload, ...state.applications]
      };
    
    case ActionTypes.UPDATE_APPLICATION:
      return {
        ...state,
        applications: state.applications.map(app =>
          app._id === action.payload._id ? action.payload : app
        )
      };
    
    case ActionTypes.SET_CHATS:
      return { ...state, chats: action.payload };
    
    case ActionTypes.ADD_CHAT:
      return {
        ...state,
        chats: [action.payload, ...state.chats]
      };
    
    case ActionTypes.UPDATE_CHAT:
      return {
        ...state,
        chats: state.chats.map(chat =>
          chat._id === action.payload._id ? action.payload : chat
        )
      };
    
    case ActionTypes.ADD_MESSAGE:
      return {
        ...state,
        chats: state.chats.map(chat =>
          chat._id === action.payload.chatId
            ? {
                ...chat,
                messages: [...chat.messages, action.payload.message],
                lastMessage: action.payload.message
              }
            : chat
        )
      };
    
    case ActionTypes.SET_NOTIFICATIONS:
      return { ...state, notifications: action.payload };
    
    case ActionTypes.ADD_NOTIFICATION:
      return {
        ...state,
        notifications: [action.payload, ...state.notifications]
      };
    
    case ActionTypes.MARK_NOTIFICATION_READ:
      return {
        ...state,
        notifications: state.notifications.map(notif =>
          notif._id === action.payload ? { ...notif, read: true } : notif
        )
      };
    
    case ActionTypes.SET_SEARCH_RESULTS:
      return { ...state, searchResults: action.payload };
    
    case ActionTypes.UPDATE_FILTERS:
      return {
        ...state,
        filters: { ...state.filters, ...action.payload }
      };
    
    case ActionTypes.RESET_FILTERS:
      return {
        ...state,
        filters: initialState.filters
      };
    
    default:
      return state;
  }
};

// Create context
const AppContext = createContext();

// Custom hook to use context
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

// Provider component
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Initialize app - check for existing token
  useEffect(() => {
    const initializeApp = async () => {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');

      if (token && userData) {
        try {
          // Verify token is still valid
          const response = await authAPI.getProfile();
          dispatch({
            type: ActionTypes.LOGIN_SUCCESS,
            payload: {
              user: response.data.user,
              token: token
            }
          });
        } catch (error) {
          // Token is invalid, remove from storage
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          dispatch({ type: ActionTypes.SET_LOADING, payload: false });
        }
      } else {
        dispatch({ type: ActionTypes.SET_LOADING, payload: false });
      }
    };

    initializeApp();
  }, []);

  // Action creators
  const actions = {
    setLoading: (loading) => dispatch({ type: ActionTypes.SET_LOADING, payload: loading }),
    setError: (error) => dispatch({ type: ActionTypes.SET_ERROR, payload: error }),
    clearError: () => dispatch({ type: ActionTypes.CLEAR_ERROR }),
    
    login: (user, token) => {
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      dispatch({
        type: ActionTypes.LOGIN_SUCCESS,
        payload: { user, token }
      });
    },
    
    logout: () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      dispatch({ type: ActionTypes.LOGOUT });
    },
    
    updateUser: (userData) => dispatch({ type: ActionTypes.UPDATE_USER, payload: userData }),
    
    setProjects: (projects) => dispatch({ type: ActionTypes.SET_PROJECTS, payload: projects }),
    addProject: (project) => dispatch({ type: ActionTypes.ADD_PROJECT, payload: project }),
    updateProject: (project) => dispatch({ type: ActionTypes.UPDATE_PROJECT, payload: project }),
    deleteProject: (projectId) => dispatch({ type: ActionTypes.DELETE_PROJECT, payload: projectId }),
    
    setApplications: (applications) => dispatch({ type: ActionTypes.SET_APPLICATIONS, payload: applications }),
    addApplication: (application) => dispatch({ type: ActionTypes.ADD_APPLICATION, payload: application }),
    updateApplication: (application) => dispatch({ type: ActionTypes.UPDATE_APPLICATION, payload: application }),
    
    setChats: (chats) => dispatch({ type: ActionTypes.SET_CHATS, payload: chats }),
    addChat: (chat) => dispatch({ type: ActionTypes.ADD_CHAT, payload: chat }),
    updateChat: (chat) => dispatch({ type: ActionTypes.UPDATE_CHAT, payload: chat }),
    addMessage: (chatId, message) => dispatch({ type: ActionTypes.ADD_MESSAGE, payload: { chatId, message } }),
    
    setNotifications: (notifications) => dispatch({ type: ActionTypes.SET_NOTIFICATIONS, payload: notifications }),
    addNotification: (notification) => dispatch({ type: ActionTypes.ADD_NOTIFICATION, payload: notification }),
    markNotificationRead: (notificationId) => dispatch({ type: ActionTypes.MARK_NOTIFICATION_READ, payload: notificationId }),
    
    setSearchResults: (results) => dispatch({ type: ActionTypes.SET_SEARCH_RESULTS, payload: results }),
    updateFilters: (filters) => dispatch({ type: ActionTypes.UPDATE_FILTERS, payload: filters }),
    resetFilters: () => dispatch({ type: ActionTypes.RESET_FILTERS })
  };

  const value = {
    ...state,
    ...actions
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};
