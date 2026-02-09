import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import customFetch from "../../utils/axios";

export const getAllJobs = createAsyncThunk(
  "allJobs/getAllJobs",
  async (_, thunkAPI) => {
    const { page, search, searchStatus, sort } = thunkAPI.getState().allJobs;

    let url = `/jobs?status=${searchStatus}&sort=${sort}&page=${page}`;

    if (search) {
      url = url + `&search=${search}`;
    }

    try {
      const token = localStorage.getItem("token");
      const { data } = await customFetch.get(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error?.response?.data?.error?.message);
    }
  },
);

export const deleteJob = createAsyncThunk(
  "allJobs/delteJob",
  async (jobId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const { data } = await customFetch.delete(`/jobs/${jobId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return jobId;
    } catch (error) {
      return rejectWithValue(error?.resposne?.data?.message);
    }
  },
);

export const updateJob = createAsyncThunk(
  "allJobs/updateJob",
  async ({ jobData, jobId }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const { data } = await customFetch.patch(`/jobs/${jobId}`, jobData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return data.job;
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message);
    }
  },
);

export const getStats = createAsyncThunk(
  "allJobs/getStats",
  async (_, thunkAPI) => {
    try {
      // Redux state ke bajaye direct localStorage use karein debug karne ke liye
      const token = localStorage.getItem("token");

      const { data } = await customFetch.get("/jobs/stats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error?.response?.data?.message);
    }
  },
);

export const analyzeJob = createAsyncThunk(
  "allJobsSlice/analyzeJob",
  async (jobId, thunkAPI) => {
    try {
      const token = localStorage.getItem("token");
      const res = await customFetch.post(
        `/jobs/analyze`,
        { jobId },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      return res.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response.data.msg);
    }
  },
);

const initialFilterStates = {
  search: "",
  searchStatus: "all",
  sort: "latest",
  sortOptions: ["latest", "oldest", "a-z", "z-a"],
};

const initialState = {
  isLoading: false,
  isDeleting: false,
  isUpdating: false,
  jobs: [],
  totalJobs: 0,
  totalPages: 1,
  page: 1,
  error: "",
  isEditing: false,
  editJobData: null,
  stats: {},
  monthlyApplications: [],
  ...initialFilterStates,
};

const allJobsSlice = createSlice({
  name: "allJobs",
  initialState,
  reducers: {
    setEditJob: (state, action) => {
      state.isEditing = true;
      state.editJobData = action.payload;
    },
    clearEditJob: (state) => {
      state.isEditing = false;
      state.editJobData = null;
    },
    handleChange: (state, { payload: { name, value } }) => {
      state.page = 1;
      state[name] = value;
    },
    clearFilter: (state) => {
      return { ...state, ...initialFilterStates };
    },
    changePage: (state, action) => {
      state.page = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllJobs.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getAllJobs.fulfilled, (state, action) => {
        console.log(action.payload);
        state.isLoading = false;
        state.jobs = action.payload.jobs;
        state.totalJobs = action.payload.totalJobs;
        state.totalPages = action.payload.numOfPages;
      })
      .addCase(getAllJobs.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(deleteJob.pending, (state) => {
        state.isDeleting = true;
        state.error = "";
      })
      .addCase(deleteJob.fulfilled, (state, action) => {
        state.isDeleting = false;
        state.jobs = state.jobs.filter((job) => job._id !== action.payload);
        state.totalJobs = action.payload.totalJobs;
        state.totalPages = action.payload.numOfPages;
      })
      .addCase(deleteJob.rejected, (state, action) => {
        state.isDeleting = false;
        state.error = action.payload;
      })
      .addCase(updateJob.pending, (state) => {
        state.isUpdating = true;
        state.error = "";
      })
      .addCase(updateJob.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.jobs = state.jobs.map((job) =>
          job._id == action.payload._id ? action.payload : job,
        );
      })
      .addCase(updateJob.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload;
      })
      .addCase(getStats.pending, (state, action) => {
        state.isLoading = true;
      })
      .addCase(getStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.stats = action.payload.defaultStats;
        state.monthlyApplications = action.payload.monthlyApplications;
      })
      .addCase(getStats.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(analyzeJob.pending, (state) => {
        state.isLoading = true; // This will trigger your "Asking AI..." state
      })
      .addCase(analyzeJob.fulfilled, (state, action) => {
        state.isLoading = false;
        // Update the specific job in the state with the new analysis
        const { jobId, analysis } = action.payload;
        state.jobs = state.jobs.map((job) =>
          job._id === jobId ? { ...job, aiAnalysis: analysis } : job,
        );
      })
      .addCase(analyzeJob.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const {
  setEditJob,
  clearEditJob,
  handleChange,
  clearFilter,
  changePage,
} = allJobsSlice.actions;
export default allJobsSlice.reducer;
