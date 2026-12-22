INSERT INTO public.departments (name)
SELECT seed.name
FROM (
    VALUES
        ('Engineering'),
        ('Human Resources'),
        ('Finance'),
        ('Marketing'),
        ('Operations'),
        ('Sales')
) AS seed(name)
WHERE NOT EXISTS (
    SELECT 1
    FROM public.departments AS department
    WHERE department.name = seed.name
);