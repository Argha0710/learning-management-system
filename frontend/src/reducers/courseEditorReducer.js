import {
  SET_COURSE,
  UPDATE_COURSE,
  ADD_MODULE,
  UPDATE_MODULE,
  DELETE_MODULE,
  ADD_LESSON,
  DELETE_LESSON,
} from "./courseActions";

export const initialState = null;

export const courseEditorReducer = (state, action) => {
  switch (action.type) {
    case SET_COURSE:
      return action.payload;

    case UPDATE_COURSE:
      if (!state) return null;
      return {
        ...state,
        ...action.payload,
      };

    case ADD_MODULE:
      if (!state) return null;
      return {
        ...state,
        modules: [...(state.modules || []), action.payload],
      };

    case UPDATE_MODULE:
      if (!state) return null;
      return {
        ...state,
        modules: (state.modules || []).map((m) =>
          m._id === action.payload._id ? { ...m, ...action.payload } : m
        ),
      };

    case DELETE_MODULE:
      if (!state) return null;
      return {
        ...state,
        modules: (state.modules || []).filter((m) => m._id !== action.payload),
      };

    case ADD_LESSON:
      if (!state) return null;
      return {
        ...state,
        modules: (state.modules || []).map((m) => {
          if (m._id === action.payload.moduleId) {
            return {
              ...m,
              lessons: [...(m.lessons || []), action.payload.lesson],
            };
          }
          return m;
        }),
      };

    case DELETE_LESSON:
      if (!state) return null;
      return {
        ...state,
        modules: (state.modules || []).map((m) => {
          if (m._id === action.payload.moduleId) {
            return {
              ...m,
              lessons: (m.lessons || []).filter(
                (l) => l._id !== action.payload.lessonId
              ),
            };
          }
          return m;
        }),
      };

    default:
      return state;
  }
};
export default courseEditorReducer;
