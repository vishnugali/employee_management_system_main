import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';

const TrainingLearning = ({ session }) => {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    const fetchCourses = async () => {
      const { data } = await supabase.from('training_courses').select('*');
      setCourses(data || []);
    };
    fetchCourses();
  }, []);

  const enroll = async (courseId) => {
    const { error } = await supabase.from('training_enrollments').insert([
      { employee_id: session.user.id, course_id: courseId }
    ]);
    if (!error) alert("Enrolled successfully!");
  };

  return (
    <div style={{ padding: '20px', color: '#fff' }}>
      <h2 style={{ color: '#38bdf8' }}>Training & Learning</h2>
      <div style={{ display: 'grid', gap: '15px' }}>
        {courses.map(course => (
          <div key={course.id} style={{ background: '#111827', padding: '15px', borderRadius: '10px', border: '1px solid #374151' }}>
            <h3>{course.title}</h3>
            <button onClick={() => enroll(course.id)} style={{ background: '#2ecc71', padding: '8px 15px', borderRadius: '5px', border: 'none', cursor: 'pointer' }}>
              Enroll Now
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TrainingLearning;