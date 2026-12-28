import React, { createContext, useContext, useState, useEffect } from 'react';
import { db, doc, onSnapshot, setDoc, getDocs, collection, updateDoc, handleFirestoreError, OperationType } from '../firebase';
import { MentorProfile } from '../types';

export const DEFAULT_MENTORS: MentorProfile[] = [
  {
    id: 'amine-rouabhia',
    name: 'Amine Rouabhia',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80',
    role: 'Founder & Lead Cinematic Editor',
    bio: 'Founder of Cutscene Academy with 8+ years directing commercials and training 610+ creators across Algeria in Adobe Premiere Pro and After Effects.',
    instagram: 'https://www.instagram.com/cutscene.dz/',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'karim-motion',
    name: 'Karim Motion',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    role: 'Motion Graphics & VFX Specialist',
    bio: 'After Effects ninja specializing in dynamic speed ramps, sound design, and high-octane automotive commercial edits.',
    instagram: 'https://www.instagram.com/cutscene.dz/',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'sarah-lens',
    name: 'Sarah Lens',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    role: 'Lead Colorist & Cinematographer',
    bio: 'DaVinci Resolve certified colorist specializing in film print emulation, ACES pipelines, and commercial aesthetics.',
    instagram: 'https://www.instagram.com/cutscene.dz/',
    updatedAt: new Date().toISOString()
  }
];

interface MentorsContextType {
  mentors: MentorProfile[];
  loadingMentors: boolean;
  getMentorByName: (name?: string) => MentorProfile | undefined;
  getMentorAvatar: (name?: string, fallback?: string) => string;
  updateMentor: (mentor: MentorProfile) => Promise<void>;
  updateMentorPfp: (mentorId: string, newAvatarUrl: string) => Promise<void>;
  addMentor: (newMentor: Omit<MentorProfile, 'id'>) => Promise<MentorProfile>;
  deleteMentor: (mentorId: string) => Promise<void>;
}

const MentorsContext = createContext<MentorsContextType | undefined>(undefined);

export const MentorsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mentors, setMentors] = useState<MentorProfile[]>(DEFAULT_MENTORS);
  const [loadingMentors, setLoadingMentors] = useState<boolean>(true);

  // Synchronize mentors from Firestore doc: config/mentors
  useEffect(() => {
    const docRef = doc(db, 'config', 'mentors');
    const unsub = onSnapshot(docRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (Array.isArray(data.list) && data.list.length > 0) {
          setMentors(data.list);
        } else {
          setMentors(DEFAULT_MENTORS);
        }
      } else {
        // Seed default mentors
        setDoc(docRef, { list: DEFAULT_MENTORS, updatedAt: new Date().toISOString() }, { merge: true })
          .catch((err) => console.warn('Mentors seed note:', err));
        setMentors(DEFAULT_MENTORS);
      }
      setLoadingMentors(false);
    }, (error) => {
      console.warn('Mentors onSnapshot error:', error);
      setLoadingMentors(false);
      try {
        handleFirestoreError(error, OperationType.GET, 'config/mentors');
      } catch {
        // Fallback to default mentors so UI stays responsive
      }
    });

    return () => unsub();
  }, []);

  const getMentorByName = (name?: string) => {
    if (!name) return undefined;
    const clean = name.trim().toLowerCase();
    return mentors.find(m => m.name.trim().toLowerCase() === clean);
  };

  const getMentorAvatar = (name?: string, fallback?: string) => {
    if (!name) return fallback || DEFAULT_MENTORS[0].avatar;
    const clean = name.trim().toLowerCase();
    const match = mentors.find(m => m.name.trim().toLowerCase() === clean);
    return match?.avatar || fallback || DEFAULT_MENTORS[0].avatar;
  };

  // Updates mentor profile and cascades to all courses taught by this mentor
  const updateMentor = async (updatedMentor: MentorProfile) => {
    const nextMentors = mentors.map(m => m.id === updatedMentor.id ? { ...updatedMentor, updatedAt: new Date().toISOString() } : m);
    setMentors(nextMentors);

    try {
      // 1. Update config/mentors doc in Firestore
      const docRef = doc(db, 'config', 'mentors');
      await setDoc(docRef, {
        list: nextMentors,
        updatedAt: new Date().toISOString()
      }, { merge: true });

      // 2. Cascade updated avatar and bio to matching courses in Firestore
      const coursesSnap = await getDocs(collection(db, 'courses'));
      const targetNameLower = updatedMentor.name.trim().toLowerCase();

      coursesSnap.forEach(async (courseDoc) => {
        const data = courseDoc.data();
        const courseInstName = (typeof data.instructor === 'object' ? data.instructor?.name : data.instructor) || data.instructorName || '';
        
        if (courseInstName.trim().toLowerCase() === targetNameLower) {
          try {
            await updateDoc(doc(db, 'courses', courseDoc.id), {
              instructorAvatar: updatedMentor.avatar,
              instructor_avatar: updatedMentor.avatar,
              instructor: {
                name: updatedMentor.name,
                avatar: updatedMentor.avatar,
                bio: updatedMentor.bio || 'Professional Instructor'
              }
            });
          } catch (courseErr) {
            console.warn(`Could not sync course ${courseDoc.id} instructor:`, courseErr);
          }
        }
      });
    } catch (err) {
      console.error('Failed to update mentor:', err);
      handleFirestoreError(err, OperationType.WRITE, 'config/mentors');
    }
  };

  const updateMentorPfp = async (mentorId: string, newAvatarUrl: string) => {
    const existing = mentors.find(m => m.id === mentorId);
    if (!existing) return;
    await updateMentor({ ...existing, avatar: newAvatarUrl });
  };

  const addMentor = async (newMentor: Omit<MentorProfile, 'id'>) => {
    const id = newMentor.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `mentor-${Date.now()}`;
    const mentorToAdd: MentorProfile = {
      ...newMentor,
      id,
      updatedAt: new Date().toISOString()
    };
    const nextList = [...mentors, mentorToAdd];
    setMentors(nextList);

    try {
      const docRef = doc(db, 'config', 'mentors');
      await setDoc(docRef, { list: nextList, updatedAt: new Date().toISOString() }, { merge: true });
      return mentorToAdd;
    } catch (err) {
      console.error('Failed to add mentor:', err);
      handleFirestoreError(err, OperationType.WRITE, 'config/mentors');
      return mentorToAdd;
    }
  };

  const deleteMentor = async (mentorId: string) => {
    const nextList = mentors.filter(m => m.id !== mentorId);
    setMentors(nextList);

    try {
      const docRef = doc(db, 'config', 'mentors');
      await setDoc(docRef, { list: nextList, updatedAt: new Date().toISOString() }, { merge: true });
    } catch (err) {
      console.error('Failed to delete mentor:', err);
      handleFirestoreError(err, OperationType.WRITE, 'config/mentors');
    }
  };

  return (
    <MentorsContext.Provider value={{
      mentors,
      loadingMentors,
      getMentorByName,
      getMentorAvatar,
      updateMentor,
      updateMentorPfp,
      addMentor,
      deleteMentor
    }}>
      {children}
    </MentorsContext.Provider>
  );
};

export const useMentors = () => {
  const context = useContext(MentorsContext);
  if (!context) {
    throw new Error('useMentors must be used within a MentorsProvider');
  }
  return context;
};
