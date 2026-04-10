import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';

const LDManagement = () => {
  const [courseTitle, setCourseTitle] = useState('');
  const [courses, setCourses] = useState([]);

  useEffect(() => { fetchCourses(); }, []);

  const fetchCourses = async () => {
    const { data } = await supabase.from('training_courses').select('*');
    setCourses(data || []);
  };

  const addCourse = async () => {
    await supabase.from('training_courses').insert([{ title: courseTitle }]);
    setCourseTitle('');
    fetchCourses();
  };

  return (
    <div style={{ padding: '20px', color: '#fff' }}>
      <h2 style={{ color: '#38bdf8' }}>L&D Management</h2>
      <div style={{ marginBottom: '20px' }}>
        <input 
          value={courseTitle} 
          onChange={(e) => setCourseTitle(e.target.value)} 
          placeholder="New Course Title" 
          style={{ padding: '10px', borderRadius: '5px' }}
        />
        <button onClick={addCourse} style={{ padding: '10px', marginLeft: '10px', background: '#38bdf8' }}>Add Course</button>
      </div>
      <ul>
        {courses.map(c => <li key={c.id}>{c.title}</li>)}
      </ul>
    </div>
  );
};

export default LDManagement;