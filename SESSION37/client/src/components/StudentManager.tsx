import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../redux/stores/index";
import { fetchStudents, addStudent, updateStudent, deleteStudent } from "../redux/slices/studentSlice";
import type { Student } from "../redux/types/types";

export default function StudentManager() {
  const dispatch = useDispatch<AppDispatch>();
  const { students, status } = useSelector((state: RootState) => state.students);

  const [studentName, setStudentName] = useState("");
  const [studentAge, setStudentAge] = useState("");
  const [studentGrade, setStudentGrade] = useState("");
  const [errors, setErrors] = useState<{ studentName?: string; studentAge?: string; studentGrade?: string }>({});
  const [editStudentId, setEditStudentId] = useState<number | null>(null);

  const [searchText, setSearchText] = useState("");
  const [gradeFilter, setGradeFilter] = useState("");
  const [sortOption, setSortOption] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchStudents());
  }, [dispatch]);

  const resetForm = () => {
    setStudentName("");
    setStudentAge("");
    setStudentGrade("");
    setErrors({});
    setEditStudentId(null);
  };

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const handleAddClick = () => {
    resetForm();
    openModal();
  };

  const handleAddOrUpdateStudent = () => {
    const newErrors: { studentName?: string; studentAge?: string; studentGrade?: string } = {};

    if (!studentName.trim()) newErrors.studentName = "Tên sinh viên không được phép để trống";
    if (!studentAge) newErrors.studentAge = "Tuổi sinh viên không được bỏ trống";
    else if (Number(studentAge) <= 0) newErrors.studentAge = "Tuổi sinh viên không được nhỏ hơn 0";
    if (!studentGrade.trim()) newErrors.studentGrade = "Tên lớp học không được để trống";

    const duplicate = students.some(
      (s) =>
        s.studentName.trim().toLowerCase() === studentName.trim().toLowerCase() &&
        s.id !== editStudentId
    );
    if (duplicate) newErrors.studentName = "Tên sinh viên không được trùng";

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    if (editStudentId !== null) {
      dispatch(
        updateStudent({
          id: editStudentId,
          updates: {
            studentName: studentName.trim(),
            studentAge: Number(studentAge),
            studentGrade: studentGrade.trim(),
          },
        })
      );
    } else {
      dispatch(
        addStudent({
          studentName: studentName.trim(),
          studentAge: Number(studentAge),
          studentGrade: studentGrade.trim(),
        })
      );
    }

    closeModal();
  };

  const handleEditClick = (student: Student) => {
    setStudentName(student.studentName);
    setStudentAge(String(student.studentAge));
    setStudentGrade(student.studentGrade);
    setEditStudentId(student.id);
    openModal();
  };

  const handleDeleteClick = (id: number) => {
    const confirmed = window.confirm("Are you sure you want to delete this student?");
    if (confirmed) dispatch(deleteStudent(id));
  };

  const existingGrades = Array.from(new Set(students.map((s) => s.studentGrade))).sort();

  const displayedStudents = students
    .filter((s) => {
      if (gradeFilter && s.studentGrade !== gradeFilter) return false;
      if (searchText && !s.studentName.toLowerCase().includes(searchText.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      switch (sortOption) {
        case "nameAsc":
          return a.studentName.localeCompare(b.studentName);
        case "nameDesc":
          return b.studentName.localeCompare(a.studentName);
        case "ageAsc":
          return a.studentAge - b.studentAge;
        case "ageDesc":
          return b.studentAge - a.studentAge;
        default:
          return 0;
      }
    });

  return (
    <div style={{ position: "relative" }}>
      {status === "loading" && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(255,255,255,0.7)",
            zIndex: 1000,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      )}

      <div style={{ backgroundColor: "#f3f4f6", width: "800px" }} className="p-4 mx-auto">
        <h2 className="mb-4" style={{ textAlign: "left" }}>🎓 Student Manager</h2>

        <button className="btn text-white mb-3 d-block ms-0" style={{ backgroundColor: "#1976d2" }} onClick={handleAddClick}>
          Add Student
        </button>

        <div className="bg-white rounded-3 shadow-sm p-3 mb-3 d-flex align-items-end gap-3">
          <input
            type="text"
            placeholder="Search by name"
            className="form-control"
            style={{ flex: 1, width: "300px" }}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />

          <div style={{ position: "relative", width: "145px" }}>
            <label
              htmlFor="gradeFilter"
              style={{
                position: "absolute",
                top: "-0.6rem",
                left: "0.5rem",
                backgroundColor: "white",
                padding: "0 0.25rem",
                fontSize: "0.8rem",
                color: "#6c757d",
              }}
            >
              Grade
            </label>
            <select
              id="gradeFilter"
              className="form-select px-2"
              style={{ width: "145px" }}
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value)}
            >
              <option value="">All</option>
              {existingGrades.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          <div style={{ position: "relative", width: "180px" }}>
            <label
              htmlFor="sortOption"
              style={{
                position: "absolute",
                top: "-0.6rem",
                left: "0.5rem",
                backgroundColor: "white",
                padding: "0 0.25rem",
                fontSize: "0.8rem",
                color: "#6c757d",
              }}
            >
              Sort
            </label>
            <select
              id="sortOption"
              className="form-select px-2"
              style={{ width: "180px" }}
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
            >
              <option value="">None</option>
              <option value="nameAsc">Name A → Z</option>
              <option value="nameDesc">Name Z → A</option>
              <option value="ageAsc">Age ↑</option>
              <option value="ageDesc">Age ↓</option>
            </select>
          </div>

          <button
            className="p-0 px-4 rounded-3 bg-transparent"
            style={{ color: "#1a76d2", border: "1px solid #1a76d2" }}
            onClick={() => {
              setSearchText("");
              setGradeFilter("");
              setSortOption("");
            }}
          >
            Clear
          </button>
        </div>

        <div className="row g-3 w-100">
          {displayedStudents.map((student) => (
            <div key={student.id} className="col-6">
              <div className="card p-3 d-flex flex-row justify-content-between align-items-center">
                <div>
                  <h4 className="mb-1 text-start">{student.studentName}</h4>
                  <p className="mb-0">
                    Age: {student.studentAge} • Grade: {student.studentGrade}
                  </p>
                </div>
                <div className="d-flex gap-2">
                  <button className="btn btn-light p-1" onClick={() => handleEditClick(student)}>🖊️</button>
                  <button className="btn btn-light p-1" onClick={() => handleDeleteClick(student.id)}>🗑️</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {isModalOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 2000,
          }}
        >
          <div style={{ backgroundColor: "white", borderRadius: "0.5rem", width: "400px", padding: "1.5rem" }}>
            <h5>{editStudentId ? "Edit Student" : "Add Student"}</h5>

            <div className="mb-3" style={{ position: "relative" }}>
              <label
                htmlFor="studentName"
                style={{
                  position: "absolute",
                  top: "-0.6rem",
                  left: "0.5rem",
                  backgroundColor: "white",
                  padding: "0 0.25rem",
                  fontSize: "0.8rem",
                  color: "#6c757d",
                }}
              >
                Name
              </label>
              <input
                id="studentName"
                type="text"
                className={`form-control ${errors.studentName ? "is-invalid" : ""}`}
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                style={{ color: errors.studentName ? "#d32f2f" : "inherit" }}
                placeholder={errors.studentName || ""}
              />
            </div>

            <div className="mb-3" style={{ position: "relative" }}>
              <label
                htmlFor="studentAge"
                style={{
                  position: "absolute",
                  top: "-0.6rem",
                  left: "0.5rem",
                  backgroundColor: "white",
                  padding: "0 0.25rem",
                  fontSize: "0.8rem",
                  color: "#6c757d",
                }}
              >
                Age
              </label>
              <input
                id="studentAge"
                type="number"
                className={`form-control ${errors.studentAge ? "is-invalid" : ""}`}
                value={studentAge}
                onChange={(e) => setStudentAge(e.target.value)}
                style={{ color: errors.studentAge ? "#d32f2f" : "inherit" }}
                placeholder={errors.studentAge || ""}
              />
            </div>

            <div className="mb-3" style={{ position: "relative" }}>
              <label
                htmlFor="studentGrade"
                style={{
                  position: "absolute",
                  top: "-0.6rem",
                  left: "0.5rem",
                  backgroundColor: "white",
                  padding: "0 0.25rem",
                  fontSize: "0.8rem",
                  color: "#6c757d",
                }}
              >
                Class
              </label>
              <input
                id="studentGrade"
                type="text"
                className={`form-control ${errors.studentGrade ? "is-invalid" : ""}`}
                value={studentGrade}
                onChange={(e) => setStudentGrade(e.target.value)}
                style={{ color: errors.studentGrade ? "#d32f2f" : "inherit" }}
                placeholder={errors.studentGrade || ""}
              />
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAddOrUpdateStudent}>
                {editStudentId ? "Save Changes" : "Add Student"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

