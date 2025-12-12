CREATE TABLE [dbo].[Tasks] (
    [Id]            INT            IDENTITY (1, 1) NOT NULL,
    [Title]         NVARCHAR (100) NOT NULL,
    [Description]   NVARCHAR (500) NULL,
    [CreatedDate]   DATETIME2 (7)  NOT NULL,
    [IsCompleted]   BIT            NOT NULL,
    [CompletedDate] DATETIME2 (7)  NULL,
    CONSTRAINT [PK_Tasks] PRIMARY KEY CLUSTERED ([Id] ASC)
);
