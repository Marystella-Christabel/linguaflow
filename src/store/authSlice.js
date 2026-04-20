import { createSlice } from '@reduxjs/toolkit';

// Load user from localStorage on startup
const loadUserFromStorage = () => {
  try {
    const serialized = localStorage.getItem('linguaflow_user');
    if (serialized) return JSON.parse(serialized);
  } catch (e) {
    console.error('Failed to load user from storage', e);
  }
  return null;
};

// Load all registered users from localStorage
const loadUsersDB = () => {
  try {
    const serialized = localStorage.getItem('linguaflow_users_db');
    if (serialized) return JSON.parse(serialized);
  } catch (e) {
    console.error('Failed to load users DB', e);
  }
  return [];
};

const saveUsersDB = (users) => {
  localStorage.setItem('linguaflow_users_db', JSON.stringify(users));
};

const savedUser = loadUserFromStorage();

const initialState = {
  user: savedUser,
  isAuthenticated: !!savedUser,
  isLoading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    loginSuccess: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.isLoading = false;
      state.error = null;
      localStorage.setItem('linguaflow_user', JSON.stringify(action.payload));
    },
    loginFailure: (state, action) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    signupSuccess: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.isLoading = false;
      state.error = null;
      localStorage.setItem('linguaflow_user', JSON.stringify(action.payload));
    },
    signupFailure: (state, action) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
      localStorage.removeItem('linguaflow_user');
    },
  },
});

// Thunk-like action creators (synchronous simulation)
export const loginUser = ({ email, password }) => (dispatch) => {
  dispatch(authSlice.actions.setLoading(true));
  dispatch(authSlice.actions.clearError());

  // Simulate network delay
  setTimeout(() => {
    const users = loadUsersDB();
    const found = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );

    if (!found) {
      dispatch(authSlice.actions.loginFailure('No account found with this email.'));
      return;
    }

    if (found.password !== password) {
      dispatch(authSlice.actions.loginFailure('Incorrect password. Please try again.'));
      return;
    }

    const { password: _, ...safeUser } = found;
    dispatch(authSlice.actions.loginSuccess(safeUser));
  }, 800);
};

export const signupUser = ({ fullName, email, password }) => (dispatch) => {
  dispatch(authSlice.actions.setLoading(true));
  dispatch(authSlice.actions.clearError());

  setTimeout(() => {
    const users = loadUsersDB();
    const exists = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );

    if (exists) {
      dispatch(authSlice.actions.signupFailure('An account with this email already exists.'));
      return;
    }

    const newUser = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2),
      fullName,
      email,
      createdAt: new Date().toISOString(),
      password, // stored for local simulation only
    };

    users.push(newUser);
    saveUsersDB(users);

    const { password: _, ...safeUser } = newUser;
    dispatch(authSlice.actions.signupSuccess(safeUser));
  }, 800);
};

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
