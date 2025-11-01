import { collection, writeBatch, getDocs, Firestore, doc } from 'firebase/firestore';
import type { Project } from './types';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

// Hardcoded user data for seeding
export const seedUsers = [
    { name: 'Alice', avatarUrl: 'https://i.pravatar.cc/150?u=alice', initials: 'A' },
    { name: 'Bob', avatarUrl: 'https://i.pravatar.cc/150?u=bob', initials: 'B' },
    { name: 'Charlie', avatarUrl: 'https://i.pravatar.cc/150?u=charlie', initials: 'C' },
    { name: 'Diana', avatarUrl: 'https://i.pravatar.cc/150?u=diana', initials: 'D' },
];


export const seedProjects: Omit<Project, 'id'>[] = [
    {
        title: 'TeamSync AI UI/UX Redesign',
        description: 'A complete overhaul of the main application interface.',
        status: 'On Track',
        progress: 65,
        members: [seedUsers[0], seedUsers[1], seedUsers[2]],
    },
    {
        title: 'Q3 Marketing Campaign',
        description: 'Launch campaign for the new TeamSync AI features.',
        status: 'At Risk',
        progress: 30,
        members: [seedUsers[0], seedUsers[3]],
    },
    {
        title: 'Infrastructure Migration to Cloud',
        description: 'Migrate all backend services to a new cloud provider.',
        status: 'On Track',
        progress: 80,
        members: [seedUsers[1], seedUsers[2], seedUsers[3]],
    },
    {
        title: 'Mobile App Development',
        description: 'Create native iOS and Android apps for TeamSync AI.',
        status: 'Off Track',
        progress: 15,
        members: [seedUsers[0], seedUsers[1], seedUsers[2], seedUsers[3]],
    },
];

export async function seedDatabase(db: Firestore) {
    const projectsCollectionRef = collection(db, 'projects');
    const querySnapshot = await getDocs(projectsCollectionRef);
    
    // Only seed if the collection is empty
    if (querySnapshot.empty) {
        const batch = writeBatch(db);
        seedProjects.forEach(project => {
            const newProjectRef = doc(projectsCollectionRef);
            batch.set(newProjectRef, project);
        });
        
        batch.commit().then(() => {
            console.log('Successfully seeded the projects collection.');
        }).catch(error => {
            if (error.code === 'permission-denied') {
                const permissionError = new FirestorePermissionError({
                    path: projectsCollectionRef.path,
                    operation: 'create', // This is a batch create operation
                    requestResourceData: { note: "Batch write for seeding projects." },
                });
                errorEmitter.emit('permission-error', permissionError);
            } else {
                console.error('Error seeding database:', error);
            }
        });

    } else {
        console.log('Projects collection already contains data, skipping seed.');
    }
}
