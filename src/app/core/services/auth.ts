import { Injectable } from '@angular/core';
import { Supabase } from './supabase';
import { AuthChangeEvent, Session, User } from '@supabase/supabase-js';

@Injectable({
  providedIn: 'root'
})
export class Auth {
  public constructor(
    private readonly supabase: Supabase
  ) {}

  public async signUp(
    email: string,
    password: string,
    fullName: string
  ) {
    return await this.supabase.client.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName
        }
      }
    });
  }

  public async signIn(email: string, password: string) {
    return await this.supabase.client.auth.signInWithPassword({
      email,
      password
    });
  }

  public async signOut() {
    return await this.supabase.client.auth.signOut();
  }

  public async getCurrentUser(): Promise<User | null> {
    const { data, error } =
      await this.supabase.client.auth.getUser();

    if (error) {
      return null;
    }

    return data.user;
  }

  public async createWorkspace(workspaceName: string) {
    return await this.supabase.client.rpc('create_workspace', {
      workspace_name: workspaceName,
    });
  }
}