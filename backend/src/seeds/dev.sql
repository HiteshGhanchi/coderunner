-- only run in development
INSERT INTO users (id, email, password) VALUES 
  ('00000000-0000-0000-0000-000000000001', 'test@test.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi')
  ON CONFLICT (email) DO NOTHING;
-- password is "password"

INSERT INTO projects (id, name, user_id) VALUES
  ('00000000-0000-0000-0000-000000000002', 'My First Project', '00000000-0000-0000-0000-000000000001')
  ON CONFLICT DO NOTHING;

INSERT INTO files (id, name, project_id, language, code) VALUES
  ('00000000-0000-0000-0000-000000000003', 'solution.cpp', '00000000-0000-0000-0000-000000000002', 'cpp', '#include<iostream>
using namespace std;
int main(){
  cout<<"Hello World"<<endl;
  return 0;
}')
  ON CONFLICT DO NOTHING;