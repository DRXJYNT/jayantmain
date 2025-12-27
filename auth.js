// Initialize Supabase
const supabaseUrl = 'https://vxyqgqxvwowvnjqtsrfp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ4eXFncXh2d293dm5qcXRzcmZwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU0MzYyODgsImV4cCI6MjA4MTAxMjI4OH0.MGq-dd1EF_1DCHQuygHZthgRAfEoJ3MfmlI_7A6-BmA';
const supabase = window.supabase.createClient(supabaseUrl, supabaseKey);

// Register function
async function registerUser(username, email, password) {
    try {
        // Check if username already exists
        const { data: existingUser } = await supabase
            .from('users')
            .select('username')
            .eq('username', username)
            .single();

        if (existingUser) {
            alert('Username already taken!');
            return false;
        }

        // Create auth user
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email: email,
            password: password,
        });

        if (authError) {
            alert('Error: ' + authError.message);
            return false;
        }

        // Add to users table
        const { error: dbError } = await supabase
            .from('users')
            .insert([
                { 
                    id: authData.user.id,
                    username: username, 
                    email: email 
                }
            ]);

        if (dbError) {
            alert('Error saving user: ' + dbError.message);
            return false;
        }

        alert('Registration successful! Please check your email to verify.');
        return true;

    } catch (error) {
        alert('Error: ' + error.message);
        return false;
    }
}

// Login function
async function loginUser(email, password) {
    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password,
        });

        if (error) {
            alert('Login failed: ' + error.message);
            return false;
        }

        alert('Login successful!');
        // Redirect to your main app page
        window.location.href = 'dashboard.html'; // Change to your app's main page
        return true;

    } catch (error) {
        alert('Error: ' + error.message);
        return false;
    }
}

// Check if user is logged in
async function checkUser() {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
}

// Logout function
async function logoutUser() {
    const { error } = await supabase.auth.signOut();
    if (!error) {
        window.location.href = 'index.html'; // Redirect to login page
    }
}