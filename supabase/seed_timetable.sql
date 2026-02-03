-- INSTRUCTIONS:
-- 1. Replace 'YOUR_USER_ID_HERE' with your actual Supabase User UUID.
-- 2. Run this script in the Supabase SQL Editor.

DO $$
DECLARE
    -- REPLACE THIS UUID WITH YOUR ACTUAL USER ID
    v_user_id UUID := 'YOUR_USER_ID_HERE'::UUID; 
    
    -- IDs for Subjects
    v_sub_os_id INTEGER;
    v_sub_tafl_id INTEGER;
    v_sub_cs_id INTEGER;
    v_sub_oopj_id INTEGER;
    v_sub_math_id INTEGER;
    v_sub_uhv_id INTEGER;
    v_sub_dt_id INTEGER;
    v_sub_vac_id INTEGER;
    v_sub_pdp_id INTEGER;
    v_sub_os_lab_id INTEGER;
    v_sub_cs_lab_id INTEGER;
    v_sub_oop_lab_id INTEGER;
    
    -- Date Loop Variables
    v_start_date DATE := '2025-02-03'; -- Assuming semester starts/resumes Monday Feb 3rd, 2025 (based on image session 25-26 even sem)
    v_end_date DATE := '2025-05-30';   -- Approximate end of semester
    v_curr_date DATE;
    v_dow INTEGER;
BEGIN
    -- 1. Insert Subjects (Using NOT EXISTS to avoid duplicates)
    INSERT INTO subjects (user_id, name) VALUES (v_user_id, 'Operating Systems') RETURNING id INTO v_sub_os_id;
    INSERT INTO subjects (user_id, name) VALUES (v_user_id, 'Theory of Automata') RETURNING id INTO v_sub_tafl_id;
    INSERT INTO subjects (user_id, name) VALUES (v_user_id, 'Cyber Security') RETURNING id INTO v_sub_cs_id;
    INSERT INTO subjects (user_id, name) VALUES (v_user_id, 'OOP With Java') RETURNING id INTO v_sub_oopj_id;
    INSERT INTO subjects (user_id, name) VALUES (v_user_id, 'Math IV') RETURNING id INTO v_sub_math_id;
    INSERT INTO subjects (user_id, name) VALUES (v_user_id, 'Universal Human Values') RETURNING id INTO v_sub_uhv_id;
    INSERT INTO subjects (user_id, name) VALUES (v_user_id, 'Domain Training') RETURNING id INTO v_sub_dt_id;
    INSERT INTO subjects (user_id, name) VALUES (v_user_id, 'Value Added Course') RETURNING id INTO v_sub_vac_id;
    INSERT INTO subjects (user_id, name) VALUES (v_user_id, 'PDP') RETURNING id INTO v_sub_pdp_id;
    INSERT INTO subjects (user_id, name) VALUES (v_user_id, 'OS Lab') RETURNING id INTO v_sub_os_lab_id;
    INSERT INTO subjects (user_id, name) VALUES (v_user_id, 'CS Lab') RETURNING id INTO v_sub_cs_lab_id;
    INSERT INTO subjects (user_id, name) VALUES (v_user_id, 'OOP Lab') RETURNING id INTO v_sub_oop_lab_id;

    -- 2. Generate Lectures
    v_curr_date := v_start_date;
    
    WHILE v_curr_date <= v_end_date LOOP
        v_dow := extract(dow from v_curr_date); -- 0=Sun, 1=Mon, ..., 6=Sat

        -- Monday (1)
        IF v_dow = 1 THEN
            INSERT INTO lectures (user_id, subject_id, lecture_date, start_time, end_time) VALUES
            (v_user_id, v_sub_cs_id, v_curr_date, '09:10', '10:00'),
            (v_user_id, v_sub_oopj_id, v_curr_date, '10:00', '10:50'),
            (v_user_id, v_sub_tafl_id, v_curr_date, '10:50', '11:40'),
            (v_user_id, v_sub_math_id, v_curr_date, '11:40', '12:30'),
            (v_user_id, v_sub_os_id, v_curr_date, '12:30', '01:20'),
            (v_user_id, v_sub_cs_id, v_curr_date, '14:20', '15:10'),
            (v_user_id, v_sub_pdp_id, v_curr_date, '15:10', '16:00'),
            (v_user_id, v_sub_os_lab_id, v_curr_date, '16:00', '16:50'); -- Assumed Lab Batch
        
        -- Tuesday (2)
        ELSIF v_dow = 2 THEN
            INSERT INTO lectures (user_id, subject_id, lecture_date, start_time, end_time) VALUES
            (v_user_id, v_sub_tafl_id, v_curr_date, '09:10', '10:00'),
            (v_user_id, v_sub_os_id, v_curr_date, '10:00', '10:50'),
            (v_user_id, v_sub_tafl_id, v_curr_date, '10:50', '11:40'),
            (v_user_id, v_sub_math_id, v_curr_date, '11:40', '12:30'),
            (v_user_id, v_sub_os_id, v_curr_date, '12:30', '01:20'),
            (v_user_id, v_sub_cs_id, v_curr_date, '14:20', '15:10'),
            (v_user_id, v_sub_oop_lab_id, v_curr_date, '15:10', '16:50');

        -- Wednesday (3)
        ELSIF v_dow = 3 THEN
            INSERT INTO lectures (user_id, subject_id, lecture_date, start_time, end_time) VALUES
            (v_user_id, v_sub_dt_id, v_curr_date, '09:10', '10:00'),
            (v_user_id, v_sub_os_id, v_curr_date, '10:00', '10:50'),
            (v_user_id, v_sub_cs_lab_id, v_curr_date, '10:50', '12:30'), -- Lab slot
            (v_user_id, v_sub_oop_lab_id, v_curr_date, '12:30', '13:20'), -- Lab continued/mixed
            (v_user_id, v_sub_os_id, v_curr_date, '14:20', '15:10'),
            (v_user_id, v_sub_math_id, v_curr_date, '15:10', '16:00'),
            (v_user_id, v_sub_math_id, v_curr_date, '16:00', '16:50');

        -- Thursday (4)
        ELSIF v_dow = 4 THEN
            INSERT INTO lectures (user_id, subject_id, lecture_date, start_time, end_time) VALUES
            (v_user_id, v_sub_vac_id, v_curr_date, '09:10', '10:00'), -- AC
            (v_user_id, v_sub_vac_id, v_curr_date, '10:00', '10:50'),
            (v_user_id, v_sub_vac_id, v_curr_date, '10:50', '11:40'),
            (v_user_id, v_sub_oopj_id, v_curr_date, '11:40', '12:30'),
            (v_user_id, v_sub_math_id, v_curr_date, '12:30', '13:20'),
            (v_user_id, v_sub_math_id, v_curr_date, '14:20', '15:10'),
            (v_user_id, v_sub_math_id, v_curr_date, '15:10', '16:00'),
            (v_user_id, v_sub_vac_id, v_curr_date, '16:00', '16:50');

        -- Friday (5)
        ELSIF v_dow = 5 THEN
            INSERT INTO lectures (user_id, subject_id, lecture_date, start_time, end_time) VALUES
            (v_user_id, v_sub_os_id, v_curr_date, '09:10', '10:00'),
            (v_user_id, v_sub_tafl_id, v_curr_date, '10:00', '10:50'),
            (v_user_id, v_sub_oopj_id, v_curr_date, '10:50', '11:40'),
            (v_user_id, v_sub_oopj_id, v_curr_date, '11:40', '12:30'),
            (v_user_id, v_sub_math_id, v_curr_date, '12:30', '13:20'),
            (v_user_id, v_sub_tafl_id, v_curr_date, '14:20', '15:10'),
            (v_user_id, v_sub_math_id, v_curr_date, '15:10', '16:00'),
            (v_user_id, v_sub_math_id, v_curr_date, '16:00', '16:50');
            
        -- Saturday (6)
        ELSIF v_dow = 6 THEN
            INSERT INTO lectures (user_id, subject_id, lecture_date, start_time, end_time) VALUES
            (v_user_id, v_sub_os_id, v_curr_date, '09:10', '10:00'),
            (v_user_id, v_sub_tafl_id, v_curr_date, '10:00', '10:50'),
            (v_user_id, v_sub_oopj_id, v_curr_date, '10:50', '11:40'),
            (v_user_id, v_sub_uhv_id, v_curr_date, '11:40', '12:30'),
            (v_user_id, v_sub_math_id, v_curr_date, '12:30', '13:20'),
            (v_user_id, v_sub_tafl_id, v_curr_date, '14:20', '15:10'),
            (v_user_id, v_sub_tafl_id, v_curr_date, '15:10', '16:00'),
            (v_user_id, v_sub_cs_id, v_curr_date, '16:00', '16:50');

        END IF;

        -- Advance date
        v_curr_date := v_curr_date + 1;
    END LOOP;
END $$;
