import Job from "../models/job.model.js";
import mongoose from "mongoose";
import moment from "moment";

export const createJob = async (req, res) => {
  try {
    req.body.createdBy = req.user._id;
    const {
      company,
      role,
      status,
      createdBy,
      jobDescription,
      location,
      salary,
    } = req.body;

    const job = await Job.create({
      createdBy,
      company,
      role,
      status,
      jobDescription,
      location,
      salary,
    });

    res.status(201).json({
      success: true,
      message: "Job created successfully",
      job,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Job creation failed",
    });
  }
};

export const getAllJobs = async (req, res) => {
  // 1. Destructure the values from the URL
  const { status, sort, search } = req.query;

  // 2. Start with a default query: "Only get MY jobs"
  const queryObject = {
    createdBy: req.user._id,
  };

  // 3. Add filters dynamically
  // IF user sent a status AND it is not 'all'...
  if (status && status !== "all") {
    queryObject.status = status;
  }

  // 4. The Search Logic (Regex)
  if (search) {
    // $regex: matches pattern
    // $options: 'i' means case-insensitive (A = a)
    queryObject.role = { $regex: search, $options: "i" };
  }

  // 5. Execute the query
  // NO AWAIT YET (We will add sorting later)
  let result = Job.find(queryObject);

  if (sort == "latest") {
    result = result.sort("-createdAt");
  }

  if (sort == "oldest") {
    result = result.sort(`createdAt`);
  }

  if (sort == "a-z") {
    result = result.sort("role");
  }

  if (sort == "z-a") {
    result = result.sort("-role");
  }

  //--PAGINATION--
  //1. Get the page from the url (default = 1)
  const page = Number(req.query.page) || 1;

  //2. Set limit per page (default = 10 jobs per page)
  const limit = Number(req.query.limit) || 2;

  //3. Calculate how many to skip
  const skip = (page - 1) * limit;

  //4. Apply the query
  result = result.skip(skip).limit(limit);

  //--PAGINATION ENDS HERE--

  // Await the result
  const jobs = await result;

  //5. Calculate total pages (for the frontend UI)
  const totalJobs = await Job.countDocuments(queryObject);
  const numOfPages = Math.ceil(totalJobs / limit);

  res.status(200).json({ jobs, totalJobs, numOfPages });
};

export const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job doesn't exist" });
    }

    if (job.createdBy.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized" });
    }

    const updatedJob = await Job.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });

    res.status(200).json({
      success: true,
      message: "Job updated",
      job: updatedJob,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Job update failed",
      error: error.message,
    });
  }
};

export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res
        .status(404)
        .json({ message: "Job doesn't exist. Please provide corret Id" });
    }

    if (job.createdBy.toString() !== req.user._id.toString()) {
      return res
        .status(401)
        .json({ success: false, message: "Not authorized" });
    }

    await Job.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, message: "Job deleted" });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Job deletiion failed",
      error: error.message,
    });
  }
};

//AGGREGATION PIPELINE:
// We group jobs by status to calculate the stats server-side
// This reduces the paylod sent to the server (Performance Organization)

export const showStats = async (req, res) => {
  try {
    const stats = await Job.aggregate([
      { $match: { createdBy: new mongoose.Types.ObjectId(req.user._id) } },
      { $group: { _id: `$status`, count: { $sum: 1 } } },
    ]);

    const objectStats = stats.reduce((acc, curr) => {
      const { _id: title, count } = curr;
      acc[title] = count;

      return acc;
    }, {});

    const defaultStats = {
      applied: objectStats.Applied || 0,
      interview: objectStats.Interview || 0,
      offer: objectStats.Offer || 0,
      declined: objectStats.Declined || 0,
    };

    let monthlyApplications = await Job.aggregate([
      { $match: { createdBy: new mongoose.Types.ObjectId(req.user._id) } },
      {
        $group: {
          _id: {
            year: { $year: `$createdAt` },
            month: { $month: `$createdAt` },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": -1, "_id.month": -1 } },
      { $limit: 6 }, //last six months only
    ]);

    //format for frontend (e.g. "Jan 2026")
    monthlyApplications = monthlyApplications
      .map((item) => {
        const {
          _id: { year, month },
          count,
        } = item;

        const date = moment()
          .month(month - 1)
          .year(year)
          .format(`MMM Y`);

        return { date, count };
      })
      .reverse(); //show oldest to newest chart

    res.status(200).json({ defaultStats, monthlyApplications });
  } catch (error) {
    return res.status(500).json({ message: `Sever Error` });
  }
};
