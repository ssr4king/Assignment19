import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmployeeService } from '../services/employee';
import { Employee } from '../models/employee';

@Component({
  selector: 'app-employee',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee.html',
  styleUrl: './employee.css'
})
export class EmployeeComponent implements OnInit {

  employees: Employee[] = [];

  employee: Employee = {
    employeeId: null as any,
    employeeName: '',
    department: '',
    designation: '',
    salary: null as any,
    age: null as any,
    gender: '',
    email: '',
    phone: '',
    profileImage: ''
  };

  isEdit = false;

  
  placeholderUrl = '';

  constructor(private empService: EmployeeService) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees() {
    this.empService.getEmployees().subscribe(data => {
      this.employees = data;
    });
  }

  setDefaultImage(event: Event) {
    const element = event.target as HTMLImageElement;
    element.src = this.placeholderUrl;
  }

  saveEmployee(form?: any) {
    if (!this.employee.employeeId || !this.employee.employeeName?.trim() || 
        !this.employee.department?.trim() || !this.employee.designation?.trim() || 
        !this.employee.salary || this.employee.salary <= 0 || 
        !this.employee.age || this.employee.age <= 0 || !this.employee.gender || 
        !this.employee.email?.trim() || !this.employee.phone?.trim()) {
      return;
    }

    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const phonePattern = /^[0-9]{10}$/;
    if (!emailPattern.test(this.employee.email) || !phonePattern.test(this.employee.phone)) {
      return;
    }

    const duplicateExists = this.employees.some(emp => 
      Number(emp.employeeId) === Number(this.employee.employeeId) && 
      (!this.isEdit || emp.id !== this.employee.id)
    );

    if (duplicateExists) {
      alert("ID is already registered");
      return;
    }

    if (this.isEdit) {
      if (this.employee.id === undefined) return;
      this.empService.updateEmployee(this.employee.id, this.employee)
        .subscribe(updatedEmp => {
          this.employees = this.employees.map(emp => emp.id === updatedEmp.id ? updatedEmp : emp);
          this.resetForm(form);
        });
    } else {
      const newEmp = { ...this.employee };
      delete newEmp.id;
      this.empService.addEmployee(newEmp)
        .subscribe(savedEmp => {
          this.employees = [...this.employees, savedEmp];
          this.resetForm(form);
        });
    }
  }

  editEmployee(emp: Employee) {
    this.employee = { ...emp };
    this.isEdit = true;
  }

  deleteEmployee(id: any) {
    const confirmDelete = confirm("Are you sure you want to delete this employee?");
    if (!confirmDelete) {
      return;
    }

    const backupEmployees = [...this.employees];
    this.employees = this.employees.filter(emp => emp.id !== id);

    this.empService.deleteEmployee(id)
      .subscribe({
        next: () => {
        },
        error: (error) => {
          console.error('Delete operation failed:', error);
          this.employees = backupEmployees;
        }
      });
  }

  resetForm(form?: any) {
    this.isEdit = false;
    if (form) {
      form.resetForm();
    }
    this.employee = {
      employeeId: null as any,
      employeeName: '',
      department: '',
      designation: '',
      salary: null as any,
      age: null as any,
      gender: '',
      email: '',
      phone: '',
      profileImage: ''
    };
  }
}
