import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import left from "../../assets/Images/lefticon.png";
import { loaders } from '../../componet/loader/Loader';
import { authorizationHeaders, Axios } from '../../componet/helper/Axios';
import { apiendpoints } from '../../componet/constants/apiroutes';
import { accessOptions } from '../../componet/constants/Data';

// ...existing code...

const initialState = {
    email: "",
    password: "",
    rolename: "",
    access: [] 
}

const RoleEdit = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [editRole, setEditStoneShape] = useState(location.state?.role || {});
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState(initialState);

    useEffect(() => {
        if (editRole && Array.isArray(editRole.access)) {
            const accessWithLabels = editRole.access.map(accessItem => {
                // Check parent option children first
                let option = accessOptions.find(opt =>
                    opt.children?.some(c => c.pathname === accessItem.pathname)
                );

                // Check single-path options if not found in children
                if (!option) option = accessOptions.find(opt => opt.pathname === accessItem.pathname);

                return { name: option?.label || '', pathname: accessItem.pathname };
            }).filter(item => item.name);

            setFormData({
                email: editRole.email || '',
                password: editRole.password || '',
                rolename: editRole.rolename || '',
                access: accessWithLabels
            });
        } else {
            setFormData(initialState);
        }
    }, [editRole]);




    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value.trimStart(),
        }));
    }

    // now accepts the whole option object and toggles access entries as { name, pathname }
    const handleAccessChange = (option) => {
        setFormData(prev => {
            const pathnames = option.children
                ? option.children.map(c => c.pathname)
                : [option.pathname];

            const allSelected = pathnames.every(p => prev.access.some(a => a.pathname === p));

            let updatedAccess;
            if (allSelected) {
                // Remove all pathnames of this option
                updatedAccess = prev.access.filter(a => !pathnames.includes(a.pathname));
            } else {
                // Add missing pathnames
                const newAccess = pathnames
                    .filter(p => !prev.access.some(a => a.pathname === p))
                    .map(p => ({ name: option.label, pathname: p }));

                updatedAccess = [...prev.access, ...newAccess];
            }

            return { ...prev, access: updatedAccess };
        });
    };



    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.email || !formData.password || !formData.rolename || formData.access.length === 0) {
            toast.error("Please fill all fields and select at least one access");
            return;
        }

        setLoading(true);

        try {
            const form = new FormData();

            form.append("email", formData.email);
            form.append("password", formData.password);
            form.append("rolename", formData.rolename);
            form.append("access", JSON.stringify(formData.access));
            // Because access is an array of objects

            const res = await Axios.post(
                apiendpoints.editRole.replace(":id", editRole.id),
                form,
                authorizationHeaders()
            );

            if (res.data?.status) {
                toast.success(res.data?.message);
                setFormData(initialState);
                navigate("/admin/role");
            } else {
                toast.error(res.data?.message);
            }

        } catch (err) {
            console.error(err);
            toast.error("Something went wrong!");
        } finally {
            setLoading(false);
        }
    };
    return (
        <>
            <section className="categorylist-section mt-4 mt-lg-4 mt-xl-5">
                <div className="edit-user">
                    <div className="row">
                        <div className="d-flex align-items-center justify-content-between gap-3">
                            <h2 className="d-flex mb-0 title">
                                <div className='pe-4' style={{ cursor: 'pointer' }} onClick={() => navigate(-1)}>
                                    <img src={left} alt="" style={{ height: '30px' }} />
                                </div>
                                <div>
                                    Edit Role
                                </div>
                            </h2>
                        </div>

                        <form className="row g-3 gx-4" onSubmit={handleSubmit}>

                            <div className="col-12 col-md-6 mb-2">
                                <label htmlFor="email" className="form-label">
                                    Email :
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    id="email"
                                    className="form-control"
                                    placeholder="Enter Email"
                                    autoComplete='off'
                                    value={formData.email}
                                    onChange={handleChange}
                                    readOnly
                                />
                            </div>

                            <div className="col-12 col-md-6 mb-2">
                                <label htmlFor="password" className="form-label">
                                    Password :
                                </label>
                                <input
                                    type="text"
                                    name="password"
                                    id="password"
                                    className="form-control"
                                    placeholder="Enter Password"
                                    autoComplete='off'
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-12 mb-2">
                                <label htmlFor="rolename" className="form-label">
                                    Role :
                                </label>
                                <input
                                    type="text"
                                    name="rolename"
                                    id="rolename"
                                    className="form-control"
                                    placeholder="Enter Role"
                                    autoComplete='off'
                                    value={formData.rolename}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-12 mb-3">
                                <label className="form-label d-block mb-3">
                                    Access :
                                </label>

                                {/* Render as 3-column grid (responsive) */}
                                <div className="row">
                                    {accessOptions.map((option) => (
                                        <div key={option.id} className="access-item col-lg-3">
                                            <div className="form-check mb-2">
                                                <input
                                                    className="form-check-input"
                                                    type="checkbox"
                                                    id={`access-${option.id}`}
                                                    value={option.value}
                                                    checked={
                                                        option.children
                                                            ? option.children.every(child => formData.access.some(a => a.pathname === child.pathname))
                                                            : formData.access.some(a => a.pathname === option.pathname)
                                                    }


                                                    onChange={() => handleAccessChange(option)}
                                                />
                                                <label className="form-check-label ps-2" htmlFor={`access-${option.id}`}>
                                                    {option.label}
                                                </label>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="text-end col-12">
                                <button
                                    type="submit"
                                    className={`submit-btn ${loading ? 'btn-loading' : ''}`}
                                    disabled={loading}
                                >
                                    {loading && loaders.small}
                                    {loading ?
                                        'Submitting...'
                                        :
                                        'Submit'
                                    }
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </section>
        </>
    )
}

export default RoleEdit
