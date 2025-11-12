import {createSlice} from '@reduxjs/toolkit';
import type {PayloadAction} from '@reduxjs/toolkit';
import {initUser, type User} from "../interface/user.interface.ts";

interface UserState {
  currentUser: User;
  loggedIn: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: UserState = {
  currentUser: initUser,
  loggedIn: false,
  loading: false,
  error: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    login(state, action: PayloadAction<User>) {
      state.currentUser = action.payload;
      state.loggedIn = true;
    },
    logout(state) {
      state.currentUser = initUser;
      state.loggedIn = false;
    },
  },
});

export const {
  login,
  logout,
} = userSlice.actions;
export default userSlice.reducer;
