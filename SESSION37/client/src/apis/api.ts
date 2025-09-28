import axios from "axios";
import type { Student } from "../redux/types/types";

const API_URL = "http://localhost:8080/students";

export const fetchStudentsApi = async (): Promise<Student[]> => {
  const res = await axios.get<Student[]>(API_URL);
  return res.data;
};

export const addStudentApi = async (task: Omit<Student, "id">): Promise<Student> => {
  const res = await axios.post<Student>(API_URL, task);
  return res.data;
};

export const updateStudentApi = async (
  id: number,
  updates: Partial<Student>
): Promise<Student> => {
  const res = await axios.put<Student>(`${API_URL}/${id}`, updates);
  return res.data;
};

export const deleteStudentApi = async (id: number): Promise<void> => {
  await axios.delete(`${API_URL}/${id}`);
};
