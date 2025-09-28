import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { fetchStudentsApi, addStudentApi, updateStudentApi, deleteStudentApi } from "../../apis/api";
import type { Student } from "../types/types";

export const fetchStudents = createAsyncThunk<Student[]>("students/fetchStudents", async () => {
  return fetchStudentsApi();
});

export const addStudent = createAsyncThunk<Student, Omit<Student, "id">>(
  "students/addStudent",
  async (student) => {
    return addStudentApi(student);
  }
);

export const updateStudent = createAsyncThunk<Student, { id: number; updates: Partial<Student> }>(
  "students/updateStudent",
  async ({ id, updates }) => {
    return updateStudentApi(id, updates);
  }
);

export const deleteStudent = createAsyncThunk<number, number>(
  "students/deleteStudent",
  async (id) => {
    await deleteStudentApi(id);
    return id;
  }
);

interface StudentState {
  students: Student[];
  status: "idle" | "loading" | "failed";
  error: string | null;
}

const initialState: StudentState = {
  students: [],
  status: "idle",
  error: null,
};

const studentSlice = createSlice({
  name: "students",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudents.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchStudents.fulfilled, (state, action: PayloadAction<Student[]>) => {
        state.status = "idle";
        state.students = action.payload;
      })
      .addCase(fetchStudents.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || null;
      })
      .addCase(addStudent.fulfilled, (state, action: PayloadAction<Student>) => {
        state.students.push(action.payload);
      })
      .addCase(updateStudent.fulfilled, (state, action: PayloadAction<Student>) => {
        const index = state.students.findIndex((s) => s.id === action.payload.id);
        if (index !== -1) state.students[index] = action.payload;
      })
      .addCase(deleteStudent.fulfilled, (state, action: PayloadAction<number>) => {
        state.students = state.students.filter((s) => s.id !== action.payload);
      });
  },
});

export default studentSlice.reducer;
