import { SchoolProfile } from "../models/SchoolProfile.model.js";

const defaultProfile = () => ({
  schoolName: "Vidhyadhristi International School",
  shortName: "VIS",
  establishedYear: 1995,
  boardAffiliation: "CBSE - Affiliation No: 2730123",
  schoolType: "Co-Educational, K-12",

  email: "info@vidhyadhristi.edu.in",
  phone: "+91 11 2345 6789",
  website: "www.vidhyadhristi.edu.in",
  address: "123, Education Lane, Sector 15, New Delhi - 110075",

  chairman: "Mr. Rajendra Prasad",
  principal: "Dr. Meera Krishnan",
  vicePrincipal: "Mrs. Anita Deshmukh",
  adminHead: "Mr. Sunil Mehta",

  currentAcademicYear: "2026-27",
  sessionStart: new Date("2026-04-01"),
  sessionEnd: new Date("2027-03-31"),
  workingDaysWeekly: 6,
});

const toResponse = (doc) => ({
  id: String(doc._id),
  schoolName: doc.schoolName,
  shortName: doc.shortName,
  establishedYear: doc.establishedYear,
  boardAffiliation: doc.boardAffiliation || "",
  schoolType: doc.schoolType || "",

  email: doc.email || "",
  phone: doc.phone || "",
  website: doc.website || "",
  address: doc.address || "",

  chairman: doc.chairman || "",
  principal: doc.principal || "",
  vicePrincipal: doc.vicePrincipal || "",
  adminHead: doc.adminHead || "",

  currentAcademicYear: doc.currentAcademicYear || "",
  sessionStart: doc.sessionStart ? doc.sessionStart.toISOString().slice(0, 10) : "",
  sessionEnd: doc.sessionEnd ? doc.sessionEnd.toISOString().slice(0, 10) : "",
  workingDaysWeekly: doc.workingDaysWeekly,
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
});

const getOrCreateProfileDoc = async () => {
  let profile = await SchoolProfile.findOne().sort({ createdAt: 1 });
  if (!profile) {
    profile = await SchoolProfile.create(defaultProfile());
  }
  return profile;
};

export const getSchoolProfile = async () => {
  const profile = await getOrCreateProfileDoc();
  return toResponse(profile);
};

export const updateSchoolProfile = async (payload) => {
  const profile = await getOrCreateProfileDoc();
  profile.schoolName = payload.schoolName;
  profile.shortName = payload.shortName;
  profile.establishedYear = payload.establishedYear;
  profile.boardAffiliation = payload.boardAffiliation;
  profile.schoolType = payload.schoolType;
  profile.email = payload.email;
  profile.phone = payload.phone;
  profile.website = payload.website;
  profile.address = payload.address;
  profile.chairman = payload.chairman;
  profile.principal = payload.principal;
  profile.vicePrincipal = payload.vicePrincipal;
  profile.adminHead = payload.adminHead;
  profile.currentAcademicYear = payload.currentAcademicYear;
  profile.sessionStart = new Date(payload.sessionStart);
  profile.sessionEnd = new Date(payload.sessionEnd);
  profile.workingDaysWeekly = payload.workingDaysWeekly;
  await profile.save();
  return toResponse(profile);
};
