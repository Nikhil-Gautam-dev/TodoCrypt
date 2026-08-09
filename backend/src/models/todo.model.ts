export interface IEncryptionConfig {
    encryptTitle: boolean;
    encryptDescription: boolean;
    encryptSecretNote: boolean;
}

export interface ITodo {
    _id?: Object;
    userId: string;
    title: any;
    description: any;
    secretNote?: any;
    encryptionConfig: IEncryptionConfig;
    completed: boolean;
    createdAt: Date;
    updatedAt: Date;
}